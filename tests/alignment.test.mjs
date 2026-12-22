import test from 'node:test'
import assert from 'node:assert/strict'
import { records, find } from '../src/catalog.ts'
import { related, compareTopics, coverage } from '../src/alignment.ts'

test('all ordered pairs partition the two topic sets without inferring gaps or assessment depth', () => {
  let pairs = 0
  for (const a of records) {
    const matches = related(a, records)
    assert.ok(matches.length > 0, a.slug)
    assert.deepEqual(matches, related(a, [...records].reverse()))
    assert.equal(new Set(matches.map((m) => m.candidate.slug)).size, matches.length)
    assert.ok(matches.every(({ candidate }) => candidate !== a))
    for (const b of records) {
      if (a === b) continue
      pairs++
      const { overlap, unconfirmed, additional } = compareTopics(a, b)
      assert.deepEqual([...overlap, ...unconfirmed].sort(), [...a.topics].sort())
      assert.deepEqual([...overlap, ...additional].sort(), [...b.topics].sort())
      assert.equal(overlap.length, compareTopics(b, a).overlap.length)
      assert.ok(unconfirmed.every((id) => !b.topics.includes(id)))
      assert.equal(
        matches.some((m) => m.candidate === b),
        overlap.length >= (a.domainId === b.domainId ? 1 : 3),
      )
    }
  }
  assert.equal(pairs, 18090)
})
test('CyberLAB Fundamentals vs Security+ V8 partitions mapped topics without assessing depth', () => {
  const a = find('fundamentals'),
    b = find('comptia-security-plus')
  assert.deepEqual(compareTopics(a, b), {
    overlap: [
      'principles', 'controls', 'crypto', 'vuln', 'detection', 'ai', 'architecture', 'network',
      'data', 'continuity', 'recovery', 'remediation', 'monitoring', 'identity', 'access',
      'incident', 'forensics', 'governance', 'risk', 'supply-chain', 'compliance', 'audit', 'awareness',
    ],
    unconfirmed: ['intel', 'threat-model', 'testing'],
    additional: [
      'ai-risk', 'cloud', 'segmentation', 'zero-trust', 'endpoint', 'hardening', 'firewalls',
      'wireless', 'secure-code', 'code-review', 'reporting', 'authentication', 'containment',
      'evidence', 'response-analysis', 'logs', 'traffic', 'privacy',
    ],
  })
  const c = records.find((c) => c.topics.length !== a.topics.length && compareTopics(a, c).overlap.length)
  assert.notEqual(compareTopics(a, c).unconfirmed.length, compareTopics(c, a).unconfirmed.length)
})

const review = {
  scopeApproved: true,
  bothEditionsCurrent: true,
  assessmentCompatible: true,
  independentReview: true,
}
const requirement = (id, depth, weight, critical = false) => ({
  id,
  depth,
  weight,
  critical,
  evidence: 'Synthetic objective ' + id,
})
const evidence = (depth) => ({ depth, evidence: 'Synthetic assessment record' })
const target = [requirement('a', 2, 2, true), requirement('b', 2, 1), requirement('c', 1, 1)]
const sample = { a: evidence(2), b: evidence(1) }
test('stage 1 synthetic example distinguishes partial, unknown and excluded objectives', () => {
  assert.deepEqual(coverage(target, sample, review), {
    L: 62.5,
    U: 87.5,
    E: 75,
    partial: ['b'],
    unknown: ['c'],
    gaps: [],
    blockers: [],
    display: false,
    eligible: false,
  })
  const gap = coverage(target, { ...sample, c: evidence(0) }, review)
  assert.deepEqual([gap.L, gap.U, gap.E, gap.gaps, gap.eligible], [62.5, 62.5, 100, ['c'], false])
  const met = coverage(target, { ...sample, c: evidence(3) }, review)
  assert.deepEqual([met.L, met.U, met.E, met.eligible], [87.5, 87.5, 100, true])
})
test('critical skill, review, currency of editions and assessment format gate recommendations', () => {
  const requirements = [requirement('a', 1, 9), requirement('b', 2, 1, true)]
  for (const depth of [null, 0, 1]) {
    const result = coverage(requirements, { a: evidence(1), b: evidence(depth) }, review)
    assert.ok(result.display && result.L >= 90 && !result.eligible)
    assert.deepEqual(result.blockers, ['b'])
  }
  const findings = { a: evidence(1), b: evidence(2) }
  for (const key of ['independentReview', 'bothEditionsCurrent', 'assessmentCompatible']) {
    const result = coverage(requirements, findings, { ...review, [key]: false })
    assert.equal(result.eligible, false)
    assert.equal(result.display, key === 'assessmentCompatible')
  }
  assert.equal(coverage(requirements, findings, { ...review, scopeApproved: false }), null)
})
test('exact boundaries, capped depth and unequal directional denominators', () => {
  const a = requirement('a', 1, 1),
    b = requirement('b', 2, 1)
  const findings = { a: evidence(3), b: evidence(1) }
  assert.equal(coverage([a, b], findings, review).L, 75)
  assert.equal(coverage([a, b], findings, review).eligible, true)
  assert.equal(coverage([a], { a: evidence(3) }, review).L, 100)
  assert.equal(coverage([a, b], { a: evidence(1), b: evidence(0) }, review).L, 50)
  const result = coverage([{ ...a, weight: 9 }, b], { a: evidence(1) }, review)
  assert.deepEqual([result.L, result.U, result.E, result.display], [90, 100, 90, true])
  assert.equal(coverage([{ ...a, weight: 8.999 }, b], { a: evidence(1) }, review).display, false)
})
test('invalid mappings or unsupported claims yield no result', () => {
  for (const bad of [
    [],
    [null],
    [...target, target[0]],
    [requirement(' ', 1, 1)],
    [requirement('a', 4, 1)],
    [requirement('a', 1, Infinity)],
    [requirement('a', 1, 0)],
    [{ ...target[0], evidence: null }],
  ])
    assert.equal(coverage(bad, {}, review), null)
  for (const invalid of [
    null,
    { a: null },
    { a: evidence(-1) },
    { a: { depth: 1, evidence: '' } },
    { x: evidence(1) },
  ])
    assert.equal(coverage(target, invalid, review), null)
  assert.equal(coverage(target, {}, { ...review, independentReview: 'pending' }), null)
})
