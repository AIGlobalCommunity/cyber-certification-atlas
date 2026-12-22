import test, { after, before } from 'node:test'
import assert from 'node:assert/strict'
import { chromium } from 'playwright'
import { AxeBuilder } from '@axe-core/playwright'
import { preview } from 'vite'
import { records, priceText } from '../../src/catalog.ts'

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
  await page.goto(base + path)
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

test('compare, prevent self-comparison, reverse direction, reload and withhold scores', async (t) => {
  const page = await visit(t, '#/compare?target=network')
  const option = page.getByLabel('Alternative certification')
  assert.equal(await option.locator('option[value="network"]').isDisabled(), true)
  await option.selectOption('fundamentals')
  await page.getByText(/There is not enough verified evidence/).waitFor()
  await page.getByRole('button', { name: 'Swap certifications' }).click()
  await page.waitForURL(/target=fundamentals&candidate=network/)
  await page.reload()
  await page.locator('.info-box').waitFor()
  assert.equal(await page.getByLabel('Target certification').inputValue(), 'fundamentals')
  assert.doesNotMatch(await page.locator('main').innerText(), /\d+%/)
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
          : !!document.querySelector('a[href="#/' + expected + '"][aria-current="page"]') ||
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
  assert.match(await page.locator('.info-box [role=status]').innerText(), /3 of 6/)
  assert.equal(await page.locator('.fee-title').count(), 2)
  assert.match(await page.locator('main').innerText(), /≈\$217.41 USD/)
  assert.match(await page.locator('main').innerText(), /\$439 USD/)
  assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth))
})
