import test from 'node:test'
import assert from 'node:assert/strict'
import { records } from '../src/catalog.ts'
import { rankings, buildSummary } from '../src/rankings.ts'
import summary from '../data/syllabi/results.json' with { type: 'json' }

const item = (slug, topics, domainId = 'operations', usd = 0) => ({
  slug,
  label: slug,
  provider: 'Test issuer',
  topics,
  domainId,
  usd,
})

test('complete ranking includes zero matches and redundant pairs, favoring a unique contribution on ties', () => {
  const target = item('target', ['logs', 'risk', 'data'])
  const a = item('a', ['logs', 'risk', 'audit'], 'operations', 500)
  const b = item('b', ['risk', 'data', 'audit'], 'operations', 500)
  const c = item('c', ['data', 'logs', 'risk'])
  const zero = item('d', ['audit'], 'management')
  const catalog = [zero, c, { ...target }, b, a]
  const { singles, pairs } = rankings(target, catalog)
  assert.deepEqual(
    singles.map((r) => [r.candidate.slug, r.covered]),
    [
      ['c', 3],
      ['a', 2],
      ['b', 2],
      ['d', 0],
    ],
  )
  assert.deepEqual(
    pairs.map((r) => [r.candidate.slug, r.second.slug, r.covered, r.extra, r.adds]),
    [
      ['a', 'b', 3, 1, true],
      ['a', 'c', 3, 1, false],
      ['b', 'c', 3, 1, false],
      ['c', 'd', 3, 1, false],
      ['a', 'd', 2, 1, false],
      ['b', 'd', 2, 1, false],
    ],
  )
  assert.deepEqual(rankings(target, catalog.toReversed()), { singles, pairs })
  assert.deepEqual(rankings(target, catalog, false), { singles, pairs: [] })
  assert.deepEqual(rankings(target, [target]), { singles: [], pairs: [] })
})

test('equal single coverage favors fewer extras, then domain, then issuer and label regardless of price', () => {
  const target = item('target', ['logs'])
  const catalog = [
    item('a', ['logs', 'risk']),
    item('b', ['logs'], 'management'),
    item('d', ['logs']),
    item('c', ['logs'], 'operations', 999),
    { ...item('z', ['logs']), provider: 'Another issuer' },
  ]
  const { singles } = rankings(target, catalog)
  assert.deepEqual(
    singles.map((r) => r.candidate.slug),
    ['z', 'c', 'd', 'b', 'a'],
  )
})

test('all directional alternatives use distinct target hits and count shared extras once', () => {
  const sets = new Map(records.map((c) => [c, new Set(c.topics)]))
  let singleCount = 0
  let pairCount = 0
  for (const target of records) {
    const goal = sets.get(target)
    const { singles, pairs } = rankings(target)
    const hits = new Map()
    for (const { candidate, covered, extra } of singles) {
      assert.notEqual(candidate, target)
      const topics = sets.get(candidate)
      const expected = goal.intersection(topics).size
      assert.equal(covered, expected)
      assert.equal(extra, topics.difference(goal).size)
      hits.set(candidate, expected)
    }
    assert.equal(singles.length, 134)
    assert.equal(hits.size, 134)
    singleCount += singles.length
    const seen = new Set()
    let previous = goal.size
    for (const { candidate, second, covered, extra, adds } of pairs) {
      assert.ok(hits.has(candidate) && hits.has(second) && candidate !== second)
      const key = [candidate.slug, second.slug].sort().join('+')
      assert.ok(!seen.has(key), key)
      seen.add(key)
      // Build the union directly, independently of the ranking code's duplicate arithmetic.
      const combined = sets.get(candidate).union(sets.get(second))
      const expected = goal.intersection(combined).size
      assert.equal(covered, expected, key)
      assert.equal(extra, combined.size - expected, key)
      assert.equal(adds, expected > hits.get(candidate) && expected > hits.get(second), key)
      assert.ok(covered <= previous, key)
      previous = covered
    }
    assert.equal(pairs.length, 8911)
    pairCount += pairs.length
  }
  assert.equal(singleCount, 18090)
  assert.equal(pairCount, 1202985)
})

test('the checked-in summary includes each target and preserves its best scores and tie counts', () => {
  assert.deepEqual(buildSummary(), summary)
  assert.deepEqual(
    summary.map((s) => s.slug),
    records.map((c) => c.slug),
  )
  for (const [index, target] of records.entries()) {
    const row = summary[index]
    const { singles, pairs } = rankings(target)
    assert.equal(row.count, target.topics.length)
    assert.equal(row.single, singles[0].candidate.slug)
    assert.equal(row.first, pairs[0].candidate.slug)
    assert.equal(row.second, pairs[0].second.slug)
    assert.equal(row.hits, Math.max(...singles.map((r) => r.covered)))
    assert.equal(row.combined, Math.max(...pairs.map((r) => r.covered)))
    assert.equal(row.singleTies, singles.filter((r) => r.covered === row.hits).length)
    assert.equal(row.pairTies, pairs.filter((r) => r.covered === row.combined).length)
    assert.equal(row.adds, pairs[0].adds)
  }
})
