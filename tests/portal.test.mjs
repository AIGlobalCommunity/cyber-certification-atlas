import test from 'node:test'
import assert from 'node:assert/strict'
import {
  domains,
  filterCatalog,
  find,
  records,
  tiers,
  issuer,
  providers,
  topicNames,
  convertUSD,
  issuerUrl,
  priceText,
  band,
} from '../src/catalog.ts'
import { method } from '../src/alignment.ts'
import { link, nav, readRoute, updatedLink } from '../src/routes.ts'

test('stage 3 retains all 24 original CyberLAB records and their three provider tiers', () => {
  const projected = records.filter((c) => c.provider === issuer)
  assert.equal(projected.length, 24)
  assert.equal(new Set(projected).size, 24)
  assert.deepEqual(
    tiers.map((t) => projected.filter((c) => c.tier === t).length),
    [8, 10, 6],
  )
  for (const item of projected) {
    assert.equal(find(item.slug), item)
    assert.equal(new URL(item.profile).origin, 'https://thegenesisera.com')
    assert.ok(!('score' in item) && !('price' in item) && !('atlasLevel' in item))
  }
})

test('filters compose, respect domain ids and accept blank and mixed case search', () => {
  assert.equal(filterCatalog(records, '   ', '', '').length, records.length)
  assert.equal(filterCatalog(records, 'SECURITY  cloud', '', 'specialist')[0].slug, 'cloud')
  assert.equal(filterCatalog(records, 'analyst', 'cloud-security', 'professional').length, 0)
  assert.equal(filterCatalog(records, '', 'ai-security', 'specialist').length, 2)
  assert.equal(filterCatalog(records, 'LLM & RAG', '', '').length, 1)
  assert.equal(filterCatalog(records, '[]?', '', '').length, 0)
})

test('hash links survive refresh, special characters, filter reset and missing routes', () => {
  assert.equal(readRoute('').page, 'roadmap')
  const h = link('explore', { q: 'LLM & RAG + #?', tier: 'professional' })
  const { params } = readRoute(h)
  assert.equal(params.get('q'), 'LLM & RAG + #?')
  assert.equal(updatedLink('explore', params, { q: '' }), '#/explore?tier=professional')
  assert.equal(readRoute('#/roadmap/extra').page, 'missing')
  for (const c of records) assert.equal(readRoute(link('certification/' + c.slug)).slug, c.slug)
})

test('coverage links keep a selected target when changing filters or switching to singles', () => {
  assert.equal(method, '0.4')
  assert.deepEqual(nav.find(([key]) => key === 'coverage'), ['coverage', 'Coverage'])
  const filters = { target: 'fundamentals', mode: 'pair', q: 'Security+', adds: '1', p: '3' }
  const route = readRoute(link('coverage', filters))
  assert.equal(route.page, 'coverage')
  assert.deepEqual(Object.fromEntries(route.params), filters)
  const changed = updatedLink('coverage', route.params, { p: '', mode: '', adds: '' })
  assert.equal(changed, '#/coverage?target=fundamentals&q=Security%2B')
})

test('all catalog entries have a unique official profile, a USD fee, and a topic mapping', () => {
  assert.equal(records.length, 135)
  assert.equal(providers.length, 21)
  assert.equal(domains.length, 20)
  assert.equal(new Set(records.map((c) => c.slug)).size, records.length)
  assert.equal(new Set(records.map((c) => c.profile)).size, records.length)
  assert.equal(new Set(records.flatMap((c) => c.topics)).size, 73)
  for (const c of records) {
    assert.match(c.slug, /^[a-z0-9-]+$/)
    for (const url of [c.profile, c.syllabus, c.priceUrl]) {
      assert.equal(issuerUrl(c.provider, url), url)
      assert.equal(new URL(url).protocol, 'https:')
    }
    assert.ok(c.priceNote.trim() && c.name.trim() && c.label.trim())
    assert.equal(c.usd, convertUSD(c.amount, c.currency, c.provider === issuer ? 'dollar' : 'cent'))
    assert.ok(c.usd >= 0 && Number.isFinite(c.usd))
    assert.ok(c.topics.length >= 2 && c.topics.every((k) => topicNames[k]))
    assert.equal(c.topics.length, new Set(c.topics).size)
    assert.equal(!!c.tier, c.provider === issuer)
  }
  assert.equal(records.filter((c) => !c.usd).length, 3)
  assert.equal(records.filter((c) => c.provider === issuer && c.priceUrl === c.profile).length, 13)
})

test('fixed USD conversion, price bands, cents and fail-closed data checks', () => {
  assert.equal(convertUSD(899, 'PLN'), 217.41)
  assert.equal(convertUSD(399, 'GBP'), 510.19)
  assert.equal(convertUSD(439, 'USD'), 439)
  assert.equal(priceText(find('fundamentals')), '≈$217')
  assert.deepEqual([0, 299.99, 300, 599.99, 600].map(band), ['low', 'low', 'mid', 'mid', 'high'])
  for (const value of [-1, NaN, null, Infinity]) assert.throws(() => convertUSD(value, 'USD'))
  assert.throws(() => convertUSD(1, 'unknown'))
  for (const url of [
    'http://thegenesisera.com',
    'https://thegenesisera.com.evil.example',
    'https://user@thegenesisera.com',
    'https://www.giac.org',
    'javascript:alert(1)',
  ])
    assert.throws(() => issuerUrl(issuer, url))
  assert.equal(
    filterCatalog(records, 'SY0-801', '', '', 'CompTIA', 'mid', 'crypto')[0].slug,
    'comptia-security-plus',
  )
  assert.equal(filterCatalog(records, 'SY0-801', '', '', 'CompTIA', 'high', 'crypto').length, 0)
})

test('only CyberLAB fees are rounded to whole dollars and retain the original PLN tariff', () => {
  for (const item of records.filter((c) => c.provider === issuer)) {
    assert.equal(item.amount, 899)
    assert.equal(item.currency, 'PLN')
    assert.equal(item.usd, 217)
    assert.equal(priceText(item), '≈$217')
  }
  assert.equal(convertUSD(100.499, 'USD', 'dollar'), 100)
  assert.equal(convertUSD(100.5, 'USD', 'dollar'), 101)
  assert.equal(priceText(records.find((c) => c.currency === 'GBP' && c.amount === 399)), '≈$510.19')
  assert.equal(priceText(records.find((c) => c.currency === 'USD' && c.amount === 70.5)), '$70.50')
})
