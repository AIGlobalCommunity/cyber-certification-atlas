import test from 'node:test'
import assert from 'node:assert/strict'
import { records, find } from '../src/catalog.ts'
import { comparePair, suggestedPairs } from '../src/pairs.ts'

const key = (a, b) => [a.slug, b.slug].sort().join('+')
const fixture = (slug, topics, usd, currency = 'USD') => ({
  ...find('comptia-security-plus'),
  slug,
  topics,
  usd,
  currency,
})
const target = fixture('target', ['controls', 'access', 'risk', 'audit'], 900)
const first = fixture('first', ['controls', 'access', 'privacy'], 0.1)
const second = fixture('second', ['access', 'risk', 'privacy', 'data'], 0.2)

test('a topic shared by both credentials counts once and extra topics cannot fill a gap', () => {
  const pair = comparePair(target, first, second)
  assert.deepEqual(pair.firstOnly, ['controls'])
  assert.deepEqual(pair.secondOnly, ['risk'])
  assert.deepEqual(pair.both, ['access'])
  assert.deepEqual(pair.missing, ['audit'])
  assert.deepEqual([...pair.extra].sort(), ['data', 'privacy'])
  assert.equal(pair.covered, 3)
  assert.equal(pair.totalUsd, 0.3)
  assert.equal(pair.estimated, false)
  const reverse = comparePair(target, second, first)
  assert.deepEqual(reverse.firstOnly, pair.secondOnly)
  assert.deepEqual(reverse.secondOnly, pair.firstOnly)
  assert.equal(reverse.covered, pair.covered)
  assert.equal(reverse.totalUsd, pair.totalUsd)
})

test('converted component fees flag a pair as estimated and the sum uses displayed dollars', () => {
  const academy = find('fundamentals')
  const gbp = records.find((item) => item.currency === 'GBP' && item.amount === 399)
  const usd = records.find((item) => item.currency === 'USD' && item.usd === 70.5)
  for (const [a, b, sum] of [
    [academy, usd, 287.5],
    [usd, gbp, 580.69],
    [academy, gbp, 727.19],
  ]) {
    const pair = comparePair(target, a, b)
    assert.equal(pair.totalUsd, sum)
    assert.equal(pair.estimated, true)
  }
  assert.equal(comparePair(academy, first, second).estimated, false)
})

test('slugs must be distinct and suggestions require a unique target contribution from each', () => {
  assert.equal(comparePair(target, { ...target }, second), null)
  assert.equal(comparePair(target, first, { ...target }), null)
  assert.equal(comparePair(target, first, { ...first }), null)
  const redundant = fixture('redundant', ['access', 'network'], 150)
  assert.deepEqual(suggestedPairs(target, [first, redundant]), [])
  const small = fixture('small', ['audit'], 50)
  assert.equal(suggestedPairs(target, [first, small]).length, 1)
  assert.deepEqual(suggestedPairs(target, [first, { ...small, domainId: 'network-security' }]), [])
})

test('all 135 profiles suggest each eligible pair once in a stable order with correct coverage', () => {
  const stats = { full: 0, partial: 0, none: 0 }
  const reversed = [...records].reverse()
  for (const t of records) {
    const matches = suggestedPairs(t, records)
    const keys = matches.map(({ first, second }) => key(first, second))
    const flipped = suggestedPairs(t, reversed).map(({ first, second }) => key(first, second))
    assert.deepEqual(keys, flipped, t.slug)
    assert.equal(new Set(keys).size, matches.length, t.slug)

    // Independent check of eligibility using union size, without the comparison helper.
    const options = records
      .filter((c) => c.slug !== t.slug)
      .map((c) => ({ c, hits: t.topics.filter((id) => c.topics.includes(id)) }))
      .filter(({ c, hits }) => hits.length >= (t.domainId === c.domainId ? 1 : 2))
    const expected = new Set()
    for (const [i, a] of options.entries()) {
      for (const b of options.slice(i + 1)) {
        const union = new Set([...a.hits, ...b.hits])
        if (union.size > Math.max(a.hits.length, b.hits.length)) expected.add(key(a.c, b.c))
      }
    }
    assert.deepEqual(new Set(keys), expected, t.slug)
    let previous = t.topics.length
    for (const pair of matches) {
      const { first, second, firstOnly, secondOnly, both, missing, covered } = pair
      assert.ok(covered <= previous, t.slug)
      previous = covered
      assert.deepEqual([...firstOnly, ...secondOnly, ...both, ...missing].sort(), [...t.topics].sort())
      assert.equal(covered, t.topics.length - missing.length)
      assert.ok(firstOnly.length && secondOnly.length)
      assert.ok(firstOnly.every((id) => first.topics.includes(id) && !second.topics.includes(id)))
      assert.ok(secondOnly.every((id) => second.topics.includes(id) && !first.topics.includes(id)))
      assert.ok(both.every((id) => first.topics.includes(id) && second.topics.includes(id)))
      assert.ok(missing.every((id) => !first.topics.includes(id) && !second.topics.includes(id)))
    }
    if (!matches.length) stats.none++
    else if (!matches[0].missing.length) stats.full++
    else stats.partial++
  }
  assert.deepEqual(stats, { full: 122, partial: 10, none: 3 })
})
