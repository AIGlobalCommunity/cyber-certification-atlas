import test from 'node:test'
import assert from 'node:assert/strict'
import crosswalks from '../data/syllabi/crosswalks.json' with { type: 'json' }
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
const scopeCases = [
  ['comptia-security-plus', 'fundamentals', 41, ['intel', 'testing', 'threat-model']],
  ['cisco-ccst-cybersecurity', 'network', 27, ['containment', 'controls', 'recovery', 'testing']],
  ['giac-gicsp', 'ot', 12, [
    'access', 'containment', 'continuity', 'controls', 'detection', 'evidence', 'firewalls',
    'monitoring', 'network', 'remediation', 'reporting', 'segmentation', 'supply-chain', 'testing', 'triage',
  ]],
  ['comptia-cysa-plus', 'soc-noc', 25, ['data']],
  ['giac-gcih', 'koordynacja-reagowania', 15, [
    'compliance', 'containment', 'continuity', 'evidence', 'intel', 'recovery', 'remediation', 'reporting', 'triage',
  ]],
  ['giac-gcld', 'cloud', 15, [
    'authentication', 'containers', 'continuity', 'crypto', 'devsecops', 'evidence', 'hardening', 'logs', 'recovery', 'reporting', 'response-analysis', 'sdlc', 'segmentation', 'supply-chain', 'triage',
  ]],
  ['giac-gcfa', 'dochodzenia-cyfrowe', 5, [
    'data', 'logs', 'malware', 'reporting',
  ]],
  ['giac-gcti', 'analiza-zagrozen', 3, [
    'briefing', 'compliance', 'controls', 'hunting', 'incident', 'logs', 'monitoring', 'osint', 'threat-model', 'traffic',
  ]],
  ['giac-gdsa', 'standardy-zabezpieczen', 11, [
    'access', 'authentication', 'compliance', 'containment', 'continuity', 'controls', 'devsecops', 'identity', 'monitoring', 'ot', 'privacy', 'recovery', 'reporting', 'risk', 'supply-chain', 'testing', 'threat-model',
  ]],
  ['isc2-sscp', 'utrzymanie-systemow', 41, [
    'governance', 'ot', 'response-analysis', 'secure-code',
  ]],
  ['isaca-crisc', 'ryzyko-i-odpornosc', 13, [
    'management', 'recovery',
  ]],
  ['isaca-cisa', 'nadzor-bezpieczenstwa', 25, [
    'privacy', 'remediation',
  ]],
  ['isc2-csslp', 'appsec', 36, [
    'briefing', 'crypto', 'recovery',
  ]],
  ['microsoft-sc-300', 'iam', 8, [
    'awareness', 'containment', 'continuity', 'controls', 'crypto', 'evidence', 'governance', 'incident', 'management', 'privacy', 'recovery', 'response-analysis', 'supply-chain', 'triage',
  ]],
  ['cyberdefenders-ccdl1', 'security-operations-foundations', 11, [
    'awareness', 'data', 'remediation',
  ]],
  ['csa-taise', 'ai-security-foundations', 14, [
    'access', 'ai-testing', 'architecture', 'awareness', 'logs', 'supply-chain',
  ]],
  ['giac-gcfe', 'threat-and-evidence-foundations', 3, [
    'incident', 'intel', 'reporting', 'risk', 'triage',
  ]],
  ['csa-cczt', 'secure-design-foundations', 3, [
    'access', 'api', 'authentication', 'continuity', 'controls', 'crypto', 'data', 'governance', 'monitoring', 'privacy', 'recovery', 'reporting', 'risk', 'segmentation', 'supply-chain', 'testing', 'threat-model',
  ]],
  ['isc2-cgrc', 'cyber-risk-foundations', 19, [
    'remediation', 'supply-chain',
  ]],
  ['qualys-vmdr', 'security-testing-foundations', 4, [
    'controls', 'evidence', 'logs', 'monitoring', 'recovery', 'risk', 'testing', 'triage',
  ]],
  ['giac-gaips', 'llm-rag-application-security', 13, [
    'access', 'containment', 'crypto', 'detection', 'evidence', 'logs', 'monitoring', 'recovery', 'remediation', 'reporting', 'response-analysis', 'sdlc', 'secure-code', 'testing',
  ]],
  ['iapp-aigp', 'ai-governance-risk', 6, [
    'access', 'ai-testing', 'audit', 'containment', 'continuity', 'controls', 'data', 'evidence', 'governance', 'incident', 'logs', 'recovery', 'remediation', 'reporting', 'response-analysis', 'risk',
  ]],
  ['comptia-secai-plus', 'ai-security-architecture', 21, [
    'architecture', 'authentication', 'briefing', 'containment', 'continuity', 'identity', 'logs', 'network', 'recovery', 'reporting', 'segmentation', 'supply-chain', 'testing',
  ]],
  ['htb-coae', 'ai-red-teaming', 7, [
    'access', 'ai-governance', 'ai-risk', 'briefing', 'data', 'detection', 'evidence', 'forensics', 'incident', 'supply-chain', 'testing',
  ]],
]

test('section guides refer to the reviewed editions and cover only documented syllabus topics', () => {
  assert.equal(crosswalks.length, scopeCases.length)
  for (const [target, candidate, count, extras] of scopeCases) {
    const guide = crosswalks.find((p) => p.target === target && p.candidate === candidate)
    const vendor = find(target)
    const academy = find(candidate)
    assert.ok(guide, target)
    assert.equal(guide.edition, vendor.evidence.edition)
    if (!['giac-gicsp', 'comptia-cysa-plus', 'comptia-security-plus', 'cisco-ccst-cybersecurity'].includes(target)) assert.ok(guide.scopeNote.trim())
    assert.deepEqual(guide.sections.map((s) => s.title), vendor.evidence.sections.map((s) => s.title))
    const goals = new Map(academy.evidence.sections.flatMap((s) => s.objectives.map((o) => [o.id, o.topics])))
    for (const [i, row] of guide.sections.entries()) {
      assert.ok(row.evidence.trim() && row.ids.length, row.title)
      assert.equal(new Set(row.ids).size, row.ids.length)
      for (const id of row.ids) assert.ok(goals.has(id), candidate + ' ' + id)
      const documented = new Set(row.ids.flatMap((id) => goals.get(id)))
      for (const topic of vendor.evidence.sections[i].topics)
        assert.ok(documented.has(topic), row.title + ' / ' + topic)
    }
    const forward = compareTopics(vendor, academy)
    const reverse = compareTopics(academy, vendor)
    assert.equal(vendor.topics.length, count)
    assert.deepEqual(forward.overlap, vendor.topics)
    assert.deepEqual(forward.unconfirmed, [])
    assert.deepEqual(forward.additional.sort(), extras)
    assert.deepEqual(reverse.unconfirmed.sort(), extras)
    assert.deepEqual(reverse.additional, [])
    assert.deepEqual(new Set(reverse.overlap), new Set(vendor.topics))
  }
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
