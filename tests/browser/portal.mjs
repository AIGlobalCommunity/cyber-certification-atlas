import test, { after, before } from 'node:test'
import assert from 'node:assert/strict'
import { chromium } from 'playwright'
import { AxeBuilder } from '@axe-core/playwright'
import { preview } from 'vite'
import { records, priceText, find } from '../../src/catalog.ts'
import crosswalks from '../../data/syllabi/crosswalks.json' with { type: 'json' }
import rankings from '../../data/syllabi/results.json' with { type: 'json' }

let server, browser, base
before(async () => {
  server = await preview({ preview: { host: '127.0.0.1', port: 0, open: false } })
  base = 'http://127.0.0.1:' + server.httpServer.address().port + '/cyber-certification-atlas/'
  browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH || undefined })
})
after(async () => {
  await browser?.close()
  await server?.close()
})

async function visit(t, path = '', width = 1366) {
  const context = await browser.newContext({ viewport: { width, height: 900 } })
  const page = await context.newPage()
  page.setDefaultTimeout(4000)
  const errors = []
  page.on('pageerror', (err) => errors.push(err.message))
  page.on('response', (r) => {
    if (!r.ok() && r.status() !== 304) errors.push(r.url())
  })
  await page.route('**/*', (route) => {
    if (route.request().url().startsWith(base)) return route.continue()
    errors.push(route.request().url())
    return route.abort()
  })
  t.after(async () => {
    await context.close()
    assert.deepEqual(errors, [], 'No runtime errors, missing assets or external requests')
  })
  await page.goto(base + (path || '#/roadmap'))
  await page.locator('h1').waitFor()
  return page
}

test('map and list show all records and URL search/filter state survives refresh', async (t) => {
  const page = await visit(t)
  assert.equal(await page.locator('.tile').count(), records.length)
  await page.keyboard.press('/')
  await page.keyboard.type('Security')
  await page.getByLabel('All domains').selectOption('ai-security')
  await page.getByLabel('All tiers').selectOption('specialist')
  await page.getByRole('button', { name: 'List', exact: true }).click()
  assert.match(page.url(), /q=Security/)
  await page.reload()
  await page.locator('.list-view').waitFor()
  assert.equal(await page.locator('.list-view li').count(), 2)
  await page.getByLabel('Search certifications').fill('zzzzz')
  await page.getByText('No certifications match your filters').waitFor()
  await page.getByRole('button', { name: 'Reset filters' }).first().click()
  assert.equal(await page.locator('.list-view li').count(), records.length)
})

test('drawer works by keyboard, restores focus, and preserves access to a deep-linked profile', async (t) => {
  const page = await visit(t)
  const trigger = page.getByRole('button', { name: 'CyberLAB Certified Security Architect' })
  await trigger.focus()
  await page.keyboard.press('Enter')
  await page.getByRole('dialog').waitFor()
  await page.keyboard.press('Escape')
  await page.getByRole('dialog').waitFor({ state: 'detached' })
  assert.ok(await trigger.evaluate((el) => el === document.activeElement))
  await trigger.click()
  await page.getByText('Full profile').click()
  await page.waitForURL(/certification\/standardy-zabezpieczen/)
  await page.reload()
  await page.getByRole('heading', { name: 'CyberLAB Certified Security Architect' }).waitFor()
  assert.match(await page.title(), /Security Architect/)
})

test('all profile routes resolve at the Pages base path, missing profile has recovery link', async (t) => {
  const page = await visit(t)
  for (const item of records) {
    await page.goto(base + '#/certification/' + item.slug)
    await page.getByRole('heading', { name: item.name, exact: true }).waitFor()
    assert.equal(await page.locator('.fee-title strong').innerText(), priceText(item) + ' USD')
    assert.equal(await page.getByRole('link', { name: /Price source/ }).getAttribute('href'), item.priceUrl)
    assert.equal(await page.locator('.fee-box p').innerText(), item.priceNote)
    assert.ok((await page.locator('.related a').count()) > 0)
    assert.equal(await page.getByRole('link', { name: /Issuer profile/ }).getAttribute('href'), item.profile)
  }
  await page.goto(base + '#/certification/unknown')
  await page.getByRole('heading', { name: 'Page not found' }).waitFor()
  await page.getByText('Back to roadmap').click()
  await page.locator('.matrix').waitFor()
})

// Independent check against the deduplicated skill sets, without using the display helper.
async function assertSingleCoverage(page, targetSlug, candidateSlug) {
  const target = find(targetSlug)
  const candidate = find(candidateSlug)
  const shared = target.topics.filter((id) => candidate.topics.includes(id)).length
  const status = await page.locator('.info-box [role=status]').innerText()
  assert.ok(status.includes(shared + ' of ' + target.topics.length), status)
  assert.ok(status.includes(Math.round((1000 * shared) / target.topics.length) / 10 + '%'), status)
}

test('compare, prevent self-comparison and recalculate directional coverage after reversal and reload', async (t) => {
  const page = await visit(t, '#/compare?target=network')
  const option = page.getByLabel('Alternative certification')
  assert.equal(await option.locator('option[value="network"]').isDisabled(), true)
  await option.selectOption('fundamentals')
  await assertSingleCoverage(page, 'network', 'fundamentals')
  assert.notEqual(find('network').topics.length, find('fundamentals').topics.length)
  await page.getByRole('button', { name: 'Swap certifications' }).click()
  await page.waitForURL(/target=fundamentals&candidate=network/)
  await page.reload()
  await page.locator('.info-box').waitFor()
  assert.equal(await page.getByLabel('Target certification').inputValue(), 'fundamentals')
  await assertSingleCoverage(page, 'fundamentals', 'network')
})

test('all nineteen syllabus crosswalks link to the cited objectives in both directions on mobile', async (t) => {
  const page = await visit(t, '', 320)
  assert.equal(crosswalks.length, 19)
  assert.equal(new Set(crosswalks.flatMap((p) => [p.target, p.candidate])).size, 38)
  for (const pair of crosswalks) {
    const vendor = find(pair.target)
    const academy = find(pair.candidate)
    const destination = '#/compare?target=' + vendor.slug + '&candidate=' + academy.slug
    for (const item of [vendor, academy]) {
      await page.goto(base + '#/certification/' + item.slug)
      await page.getByRole('heading', { name: item.name, exact: true }).waitFor()
      const link = page.locator('.source-proof a').filter({ hasText: 'Compare sections with' })
      assert.equal(await link.getAttribute('href'), destination)
      if (item === academy) await link.click()
    }
    for (const [target, alternative] of [[vendor, academy], [academy, vendor]]) {
      await page.waitForURL(base + '#/compare?target=' + target.slug + '&candidate=' + alternative.slug)
      await page.waitForFunction(
        (slug) => document.querySelector('select[aria-label="Target certification"]')?.value === slug,
        target.slug,
      )
      await assertSingleCoverage(page, target.slug, alternative.slug)
      const details = page.locator('.trace details').filter({ hasText: 'sections with CyberLAB objectives' })
      await details.locator('summary').press('Enter')
      await details.locator('.trace-item').first().waitFor()
      assert.equal(await details.locator('a.external').first().getAttribute('href'), vendor.evidence.url)
      if (pair.scopeNote) assert.ok((await details.innerText()).includes(pair.scopeNote))
      assert.equal(pair.sections.length, vendor.evidence.sections.length)
      const rows = await details.locator('.trace-item').evaluateAll((nodes) =>
        nodes.map((node) => ({
          title: node.querySelector('strong').textContent,
          evidence: node.querySelector('p').textContent,
          links: [...node.querySelectorAll('a')].map((a) => a.href),
        })),
      )
      assert.deepEqual(
        rows,
        pair.sections.map(({ ids, evidence }, i) => ({
          title: vendor.evidence.sections[i].title,
          evidence,
          links: ids.map((id) => academy.syllabus.split('#')[0] + '#cel-' + id.replace('.', '-')),
        })),
      )
      assert.ok(rows.every((row) => row.links.length > 0 && row.evidence.trim().length > 0))
      assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), target.slug)
      if (target === vendor) await page.getByRole('button', { name: 'Swap certifications' }).click()
    }
  }
  await page.goto(base + '#/compare?target=network&candidate=cloud')
  await page.waitForFunction(
    () => document.querySelector('select[aria-label="Target certification"]')?.value === 'network',
  )
  assert.equal(
    await page.locator('.trace summary').filter({ hasText: 'sections with CyberLAB objectives' }).count(),
    0,
  )
})

test('saved credentials persist locally, can be removed and navigation works on a phone', async (t) => {
  const page = await visit(t, '', 360)
  await page.getByRole('button', { name: 'Save Secure Design Foundations', exact: true }).click()
  await page.getByRole('link', { name: /Saved certifications/ }).click()
  await page.waitForURL(/#\/saved/)
  await page.reload()
  await page.locator('.list-view').waitFor()
  assert.equal(await page.locator('.list-view li').count(), 1)
  await page.getByRole('button', { name: 'Save Secure Design Foundations', exact: true }).click()
  await page.getByText('No saved certifications yet').waitFor()
  await page.getByRole('button', { name: 'Menu' }).click()
  await page.getByRole('link', { name: 'Career Paths' }).click()
  await page.locator('.resource-grid a').first().click()
  await page.locator('.list-view').waitFor()
  assert.equal(await page.getByLabel('All domains').inputValue(), 'security-operations')
})

test('no viewport overflow on small and large screens or with long selections', async (t) => {
  const page = await visit(t)
  for (const width of [320, 360, 390, 768, 1024, 1280, 1920]) {
    await page.setViewportSize({ width, height: 850 })
    for (const [hash, title] of [
      ['roadmap', 'Certification roadmap'],
      ['explore?domain=identity-access-management&tier=specialist', 'Explore certifications'],
      ['compare?target=security-operations-foundations&candidate=appsec', 'Compare certifications'],
      ['coverage', 'Syllabus coverage'],
      ['frameworks', 'Skills frameworks'],
      ['methodology', 'Methodology'],
    ]) {
      await page.goto(base + '#/' + hash)
      await page.getByRole('heading', { name: title, exact: true }).waitFor()
      assert.ok(
        await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth),
        hash + ' @ ' + width,
      )
    }
  }
})

test('automated WCAG A/AA scan of portal views and mobile dialog', async (t) => {
  const page = await visit(t)
  const issues = []
  for (const hash of [
    'roadmap',
    'explore',
    'compare?target=network&candidate=cloud',
    'compare?target=tcm-pnpt&candidate=tcm-pjpt&second=tcm-porp&mode=pair',
    'coverage',
    'career-paths',
    'frameworks',
    'methodology',
    'saved',
    'about',
    'providers',
    'changes',
    'certification/iam',
    'roadmap?view=map',
  ]) {
    await page.goto(base + '#/' + hash)
    await page.waitForFunction((hash) => {
      const expected = hash.split('?')[0]
      return (
        document.querySelector('main h1')?.textContent &&
        document.title.startsWith(document.querySelector('main h1').textContent) &&
        (expected.startsWith('certification/')
          ? !!document.querySelector('.profile')
          : (expected === 'coverage' && !!document.querySelector('.coverage-results li')) ||
            !!document.querySelector('a[href="#/' + expected + '"][aria-current="page"]') ||
            { providers: 'Providers', about: 'About the Atlas', changes: 'Change log' }[expected] ===
              document.querySelector('h1').textContent)
      )
    }, hash)
    if (hash === 'roadmap?view=map') {
      await page.setViewportSize({ width: 360, height: 800 })
      await page.locator('.tile-name').first().click()
      await page.getByRole('dialog').waitFor()
    }
    const result = await new AxeBuilder({ page })
      .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'])
      .analyze()
    for (const v of result.violations) issues.push([hash, v.id, v.nodes[0].target, v.nodes[0].failureSummary])
  }
  assert.deepEqual(issues, [])
})

test('mobile map supports keyboard-identifiable controls and storage denial', async (t) => {
  const page = await visit(t, '', 390)
  await page.addInitScript(() =>
    Object.defineProperty(window, 'localStorage', {
      get() {
        throw Error('Storage disabled')
      },
    }),
  )
  await page.reload()
  await page.locator('.tile-name').first().waitFor()
  const results = await new AxeBuilder({ page })
    .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'])
    .analyze()
  assert.deepEqual(
    results.violations.map((v) => [v.id, v.nodes[0].target, v.nodes[0].failureSummary]),
    [],
  )
  await page.getByRole('button', { name: 'Save Secure Design Foundations', exact: true }).click()
  await page.getByText(/Browser storage is unavailable/).waitFor()
  await page.getByRole('link', { name: /Saved certifications/ }).click()
  await page.getByText('1 certification', { exact: true }).waitFor()
})

test('the preview works with static hosting and no network fallback', async (t) => {
  const page = await visit(t, '#/roadmap?domain=ai-security')
  await page.context().setOffline(true)
  await page.getByRole('button', { name: 'CyberLAB Certified AI Governance & Risk' }).click()
  await page.getByRole('dialog').getByRole('link', { name: 'Compare', exact: true }).click()
  await page.waitForURL(/compare\?target=ai-governance-risk/)
  await page.locator('.choice').first().waitFor()
  assert.equal(await page.getByLabel('Target certification').inputValue(), 'ai-governance-risk')
  await page.getByRole('link', { name: 'Frameworks', exact: true }).click()
  await page.getByRole('heading', { name: 'Skills frameworks' }).waitFor()
  await page.goBack()
  await page.getByLabel('Target certification').waitFor()
  assert.equal(await page.getByLabel('Target certification').inputValue(), 'ai-governance-risk')
})

test('keyboard access to the mobile menu and Escape returns focus', async (t) => {
  const page = await visit(t, '', 390)
  const menu = page.getByRole('button', { name: 'Menu' })
  await menu.focus()
  await page.keyboard.press('Enter')
  const first = page.getByRole('navigation', { name: 'Main' }).getByRole('link').first()
  await first.waitFor()
  assert.ok(await first.evaluate((el) => el === document.activeElement))
  await page.keyboard.press('Escape')
  await first.waitFor({ state: 'hidden' })
  assert.ok(await menu.evaluate((el) => el === document.activeElement))
})

test('list exposes both official links, sorts USD and combines skill, price and provider filters', async (t) => {
  const page = await visit(t, '#/explore', 390)
  const rows = page.locator('.list-view li')
  assert.equal(await rows.count(), records.length)
  assert.equal(await rows.locator('.list-links a').count(), records.length * 2)
  await page.getByLabel('Name A–Z').selectOption('asc')
  assert.equal(await rows.first().locator('.fee').innerText(), '$0')
  await page.getByLabel('Name A–Z').selectOption('desc')
  assert.equal(
    await rows.first().locator('.fee').innerText(),
    priceText([...records].sort((a, b) => b.usd - a.usd)[0]),
  )
  await page.getByLabel('All providers').selectOption('CompTIA')
  await page.getByLabel('All prices').selectOption('mid')
  await page.getByLabel('All skills').selectOption('crypto')
  await page.reload()
  await page.getByRole('button', { name: 'CompTIA Security+' }).waitFor()
  assert.equal(
    await rows.count(),
    records.filter(
      (c) => c.provider === 'CompTIA' && c.usd >= 300 && c.usd < 600 && c.topics.includes('crypto'),
    ).length,
  )
  assert.equal(await page.getByLabel('All tiers').count(), 0)
  await page.getByRole('button', { name: 'Reset filters' }).click()
  assert.equal(await rows.count(), records.length)
})

test('related links compare topics and prices across issuers on a narrow phone', async (t) => {
  const page = await visit(t, '#/certification/fundamentals', 320)
  await page.locator('.related a[href*="candidate=comptia-security-plus"]').click()
  await page.locator('.differences').waitFor()
  await assertSingleCoverage(page, 'fundamentals', 'comptia-security-plus')
  assert.equal(await page.locator('.fee-title').count(), 2)
  assert.match(await page.locator('main').innerText(), /≈\$217 USD/)
  assert.match(await page.locator('main').innerText(), /\$439 USD/)
  assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth))
})

test('PNPT compared with PJPT + PORP shows 80% coverage, the missing briefing, price and shareable matrix', async (t) => {
  const page = await visit(t, '', 390)
  await page.getByLabel('Search certifications').fill('PNPT')
  await page.locator('.tile-name').click()
  const card = page.locator('dialog .pair-preview')
  await card.getByLabel('Order top pairs').selectOption('inside')
  assert.match(await card.innerText(), /4 of 5 topics/)
  assert.match(await card.innerText(), /80%/)
  assert.deepEqual(await card.locator('.pair-name strong').allTextContents(), ['PJPT', 'PORP'])
  assert.match(await card.innerText(), /\$648 USD/)
  await card.getByRole('link', { name: 'View breakdown' }).click()
  await page.waitForURL(/target=tcm-pnpt&candidate=tcm-pjpt&second=tcm-porp/)
  await page.reload()
  await page.locator('.topic-grid').waitFor()
  assert.equal(await page.locator('.topic-grid tbody tr').count(), 5)
  assert.equal(await page.locator('.topic-grid .present').count(), 10)
  assert.equal(await page.locator('.topic-grid .gap-row').count(), 1)
  assert.match(await page.locator('.topic-grid .gap-row').innerText(), /present assessment findings/i)
  assert.match(await page.locator('.pair-summary').innerText(), /4 of 5/)
  assert.match(await page.locator('.pair-summary').innerText(), /80%/)
  assert.equal(await page.locator('.pair-details .fee-title').count(), 3)
  assert.equal(await page.locator('.pair-details a').filter({ hasText: 'Price source' }).count(), 3)
  for (const w of [320, 390, 768, 860, 1280]) {
    await page.setViewportSize({ width: w, height: 820 })
    assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth))
  }
})

test('partial pairs explain gaps, support navigation and find the cheapest equal-coverage pair', async (t) => {
  const page = await visit(t, '#/certification/centri-btl2', 320)
  const card = page.locator('.pair-preview')
  const original = await card.locator('.pair-open').getAttribute('href')
  assert.match(await card.innerText(), /10 of 11 topics/)
  assert.match(await card.innerText(), /90\.9%/)
  assert.match(await card.innerText(), /≈\$322 USD/)
  assert.match(original, /candidate=analiza-zagrozen&second=htb-cjca/)
  await card.getByLabel('Next pair').click()
  assert.notEqual(await card.locator('.pair-open').getAttribute('href'), original)
  assert.match(await card.innerText(), /≈\$1,216 USD/)
  await card.getByLabel('Previous pair').click()
  assert.equal(await card.locator('.pair-open').getAttribute('href'), original)
  await card.getByLabel('Order top pairs').selectOption('cost')
  await card.getByLabel('Next pair').click()
  assert.match(await card.innerText(), /≈\$342 USD/)
  assert.match(await card.locator('.pair-open').getAttribute('href'), /candidate=cisco-ccst-cybersecurity&second=analiza-zagrozen/)
  await card.getByLabel('Previous pair').click()
  assert.match(await card.innerText(), /≈\$322 USD/)
  assert.match(await card.locator('.pair-open').getAttribute('href'), /candidate=analiza-zagrozen&second=htb-cjca/)
  assert.match(await card.innerText(), /≈\$217/)
  assert.match(await card.innerText(), /90\.9%/)
  await card.locator('.pair-open').click()
  await page.locator('.topic-grid').waitFor()
  assert.equal(await page.locator('.gap-row').count(), 1)
  assert.match(await page.locator('.pair-summary').innerText(), /10 of 11/)
  assert.match(await page.locator('.pair-summary').innerText(), /90\.9%/)
  assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth))
})

test('within target mode exposes reverse containment even when another pair covers more', async (t) => {
  const page = await visit(t, '#/certification/giac-gcfr')
  await page.getByLabel('Order top pairs').selectOption('inside')
  await page.locator('.pair-open').click()
  await page.locator('.topic-grid').waitFor()
  assert.equal(await page.locator('.extra-row').count(), 0)
  assert.match(await page.locator('.pair-summary').innerText(), /8 of 12/)
  assert.match(await page.locator('.pair-summary').innerText(), /66\.7%/)
  assert.match(
    await page.locator('.pair-summary').innerText(),
    /target covers every topic listed for the pair/,
  )
})

test('manual pair entry handles missing suggestions, duplicate links and switching modes', async (t) => {
  const page = await visit(t, '#/certification/tcm-porp')
  await page.getByText('Choose two certificates').click()
  const a = page.getByLabel('First alternative'),
    b = page.getByLabel('Second alternative')
  assert.ok(await a.locator('option[value="tcm-porp"]').isDisabled())
  await a.selectOption('fundamentals')
  assert.ok(await b.locator('option[value="fundamentals"]').isDisabled())
  await b.selectOption('network')
  await page.locator('.topic-grid').waitFor()
  assert.equal(await page.locator('.pair-cost strong').innerText(), '≈$434 USD')
  await page.getByText('One vs one', { exact: true }).click()
  await page.locator('.differences').waitFor()
  assert.equal(await page.getByLabel('Alternative certification').inputValue(), 'fundamentals')
  await page.getByText('One vs two', { exact: true }).click()
  await b.waitFor()
  assert.equal(await b.inputValue(), '')
  await page.goto(base + '#/compare?target=network&candidate=fundamentals&second=network')
  await page.waitForFunction(
    () => document.querySelector('select[aria-label="Target certification"]').value === 'network',
  )
  assert.equal(await b.inputValue(), '')
  assert.equal(await page.locator('.topic-grid').count(), 0)
})

test('coverage report filters 135 targets, ranks all pairs and shows sources for each matched topic', async (t) => {
  const page = await visit(t, '#/coverage', 390)
  const rows = page.locator('.coverage-results li')
  assert.equal(await rows.count(), 135)
  const filters = page.locator('.coverage-filters')
  await filters.locator('select').first().selectOption('CyberLAB Academy')
  assert.equal(await rows.count(), 24)
  await filters.locator('select').last().selectOption('improved')
  const gains = rankings.filter((r) => find(r.slug).provider === 'CyberLAB Academy' && r.combined > r.hits)
  assert.deepEqual(
    await rows.evaluateAll((items) => items.map((li) => li.dataset.target).sort()),
    gains.map((r) => r.slug).sort(),
  )
  await filters.getByRole('button', { name: 'Reset' }).click()
  await filters.locator('input').fill('PNPT')
  assert.equal(await rows.count(), 1)
  await rows.locator('.target-name .external').click()
  const list = page.locator('.ranking-list li')
  await list.first().waitFor()
  await page.getByRole('button', { name: 'Singles (134)' }).waitFor()
  await page.getByRole('button', { name: 'Pairs (8,911)' }).click()
  await page.getByRole('button', { name: 'Next results' }).click()
  assert.match(await page.locator('.result-count').innerText(), /41–80 of 8,911/)
  await page.getByRole('checkbox', { name: /Exclude/ }).check()
  await page.getByRole('checkbox', { name: /Both add/ }).check()
  assert.doesNotMatch(await page.locator('.ranking-list').innerText(), /TCM Security|No gain/)
  await filters.getByRole('button', { name: 'Reset' }).click()
  await filters.locator('input[type=search]').fill('PJPT PORP')
  assert.equal(await list.count(), 1)
  await list.locator('.result-link').click()
  await page.locator('.trace summary').click()
  await page.locator('.trace-item').first().waitFor()
  assert.equal(await page.locator('.trace-item').count(), 5)
  assert.match(await page.locator('.trace-item').last().innerText(), /Live 15-minute/)
  assert.equal(await page.locator('.code-matches').count(), 0)
  assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth))
})

test('declared NICE breakdown remains separate from the topic percentage and ECSF context', async (t) => {
  const page = await visit(t, '#/compare?target=fundamentals&candidate=cloud&second=iam', 320)
  const topics = find('fundamentals').topics
  const union = new Set([...find('cloud').topics, ...find('iam').topics])
  const shared = topics.filter((id) => union.has(id)).length
  const summary = await page.locator('.pair-summary').innerText()
  assert.ok(summary.includes(shared + ' of ' + topics.length))
  assert.ok(summary.includes(Math.round((1000 * shared) / topics.length) / 10 + '%'))
  const panel = page.locator('.code-matches')
  assert.match(await panel.innerText(), /25\.6%.*20%.*26\.1%/s)
  await panel.locator('summary').click()
  assert.match(await panel.innerText(), /Shared ECSF roles/)
  assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth))
  await page.getByLabel('First alternative').selectOption('isc2-cissp')
  assert.equal(await panel.count(), 0)
  await page.locator('.pair-details .source-proof').first().locator('summary').first().click()
  const section = page.locator('.scope-section').first()
  await section.locator('summary').click()
  assert.match(await section.innerText(), /NICE · .+ECSF ·/s)
})

test('the default PL/EN roadmap opens each reviewed pair and shows the same objective links', async (t) => {
  const page = await visit(t, './', 390)
  await page.waitForURL(/roadmap\.html$/)
  assert.equal(await page.locator('#matrix button[data-i]').count(), records.length)
  const data = await page.locator('#data').evaluate(el => JSON.parse(el.textContent))
  const index = slug => data.items.findIndex(c => c.slug === slug)
  await page.locator('#pl').click()
  for (const g of crosswalks) {
    const vendor = index(g.target), academy = index(g.candidate)
    await page.goto(base + 'roadmap.html#map')
    await page.locator('#matrix button[data-i="' + academy + '"]').click()
    assert.equal(await page.locator('#detail .path').count(), data.summary[academy].filter((r, i, all) => i < 2 && (r || all[i + 2])).length)
    assert.match(await page.locator('#detail').innerText(), /Jak opanować ten zakres/)
    const pair = page.locator('#detail .guide-link a')
    assert.equal(await pair.getAttribute('href'), '#compare/' + vendor + '/' + academy)
    await pair.click()
    const panel = page.locator('details.guide')
    await panel.locator('summary').click()
    assert.match(await panel.locator('summary').innerText(), /Porównaj zakresy programów/)
    assert.equal(await panel.locator('.source').count(), g.sections.length)
    if (g.scopeNote) {
      const note = panel.locator(':scope > p').first()
      const polish = await note.innerText()
      assert.ok(polish.length > 50 && polish !== g.scopeNote)
      const title = panel.locator('.source h3').first()
      if (!g.target.startsWith('giac-')) assert.notEqual(await title.innerText(), g.sections[0].title)
      await page.locator('#en').click()
      assert.equal(await note.innerText(), g.scopeNote)
      assert.equal(await title.innerText(), g.sections[0].title)
      await page.locator('#pl').click()
      assert.equal(await note.innerText(), polish)
    }
    const vendorCount = find(g.target).topics.length
    assert.match(await page.locator('.metrics b').first().innerText(), /^100%$/)
    const expected = g.sections.flatMap(s => s.ids.map(id =>
      find(g.candidate).syllabus.split('#')[0] + '#cel-' + id.replace('.', '-')))
    assert.deepEqual(await panel.locator('.guide-goals a').evaluateAll(nodes => nodes.map(a => a.href)), expected)
    assert.match(await panel.locator('.guide-goals a').first().innerText(), /^Cel /)
    const editorial = data.items[academy].evidence.sections.flatMap(s =>
      s.direct.flatMap(code => s.examples?.[code] ?? []))
    const profileProof = page.locator('.proof').last()
    const sources = await profileProof.locator('.guide-goals a').evaluateAll(nodes => nodes.map(a => a.href))
    assert.deepEqual(sources, editorial.map(id =>
      find(g.candidate).syllabus.split('#')[0] + '#cel-' + id.replace('.', '-')))
    assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1))
    await page.goto(base + 'roadmap.html#compare/' + academy + '/' + vendor)
    await page.waitForFunction(i => document.querySelector('.choices select')?.value === String(i), academy)
    assert.equal(await panel.count(), 1)
    assert.equal(await page.locator('.metrics b').first().innerText(),
      (Math.round(1000 * vendorCount / find(g.candidate).topics.length) / 10) + '%')
  }
  await page.locator('#en').click()
  assert.match(await page.locator('.guide summary').innerText(), /Compare syllabus sections/)
  await page.goto(base + 'roadmap.html#budget')
  await page.getByText('With a cheaper option', { exact: true }).waitFor()
  const eligible = data.items.filter(item => !item.tier && item.usd >= 900)
  const qualified = eligible.filter(item => data.summary[item.target].slice(2).some(Boolean))
  assert.equal(await page.locator('.metrics b').nth(1).innerText(), String(qualified.length))
})
