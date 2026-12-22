import test from 'node:test'
import assert from 'node:assert/strict'
import { readMap, synchronize, evidence } from '../scripts/roadmap.mjs'
import { find, records } from '../src/catalog.ts'
import guides from '../data/syllabi/crosswalks.json' with { type: 'json' }

test('standalone map uses the same topic and section evidence as the comparison portal', () => {
  const snapshot = readMap()
  assert.equal(snapshot.items.length, records.length)
  assert.deepEqual(synchronize(structuredClone(snapshot)), snapshot)
  for (const { slug, evidence: { sections } } of snapshot.items) {
    const source = find(slug).evidence
    assert.deepEqual(sections.map(s => s.title), source.sections.map(s => s.title), slug)
    assert.deepEqual(sections.map(s => s.topics), source.sections.map(s => s.topics), slug)
  }
  assert.deepEqual(snapshot.guides, guides.map(g => ({
    target: g.target, candidate: g.candidate, scopeNote: g.scopeNote ?? null, objectives: g.sections.map(row => row.ids),
  })))
})

test('recompute every non-empty roadmap summary score and fee with plain sets', () => {
  const { items, summary } = readMap()
  const dimensions = items.map(evidence)
  const price = i => Math.round(items[i].usd * 100)
  for (const [t, alternatives] of summary.entries()) {
    for (const [mode, row] of alternatives.entries()) {
      if (!row) continue
      const [a, b, hits, total] = row
      const ids = b == null ? [a] : [a, b]
      assert.equal(new Set([t, ...ids]).size, ids.length + 1)
      assert.equal(total, ids.reduce((n, i) => n + price(i), 0))
      if (mode >= 2) assert.ok(total < price(t))
      const actual = dimensions[t].map((xs, k) => {
        const union = new Set(ids.flatMap(i => dimensions[i][k]))
        return xs.filter(x => union.has(x)).length
      })
      assert.deepEqual(actual, hits, items[t].slug)
    }
  }
})

test('editorial additions point to numbered source goals without changing issuer declarations', () => {
  const snapshot = readMap()
  const reviewed = snapshot.items.filter(item => item.evidence.sections.some(s => s.examples))
  assert.equal(reviewed.length, 20)
  for (const item of reviewed) {
    const source = find(item.slug)
    for (const [i, section] of item.evidence.sections.entries()) {
      const goals = new Set(source.evidence.sections[i].objectives.map(o => o.id))
      for (const [code, examples] of Object.entries(section.examples ?? {})) {
        assert.ok(section.direct.includes(code) && snapshot.nice[code])
        assert.ok(examples.length && examples.every(id => goals.has(id)))
      }
    }
  }
})

test('cover all 24 CyberLAB programs while keeping independent framework gaps visible', () => {
  const snapshot = readMap()
  const candidates = new Set(guides.map(g => g.candidate))
  assert.equal(candidates.size, 24)
  const academy = snapshot.items.filter(item => item.name.startsWith('CyberLAB Certified '))
  assert.deepEqual(new Set(academy.map(item => item.slug)), candidates)
  const dimensions = slug => evidence(snapshot.items.find(item => item.slug === slug))
  for (const { target, candidate } of guides) {
    const [topics] = dimensions(candidate)
    assert.ok(dimensions(target)[0].every(t => topics.includes(t)), candidate)
  }
  assert.ok(dimensions('qualys-vmdr')[3].includes('S0543'))
  assert.ok(!dimensions('security-testing-foundations')[3].includes('S0543'))
  assert.ok(dimensions('security-testing-foundations')[4].includes('T1119'))
  for (const [target, candidate] of [
    ['giac-gaips', 'llm-rag-application-security'],
    ['comptia-secai-plus', 'ai-security-architecture'],
  ]) {
    assert.ok(dimensions(target)[2].includes('Cybersecurity Researcher'))
    assert.ok(!dimensions(candidate)[2].includes('Cybersecurity Researcher'))
  }
})
