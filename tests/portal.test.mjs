import test from 'node:test'
import assert from 'node:assert/strict'
import { areas, domains, filterCatalog, find, records, tiers } from '../src/catalog.ts'
import { link, readRoute, updatedLink } from '../src/routes.ts'

test('all 24 draft records appear once in the preview matrix', () => {
  assert.equal(domains.length, 15)
  const projected = areas.flatMap((row) =>
    tiers.flatMap((tier) => records.filter((c) => row.domains.includes(c.domainId) && tier === c.tier)),
  )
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
  assert.equal(filterCatalog(records, '   ', '', '').length, 24)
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
