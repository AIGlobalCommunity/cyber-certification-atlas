// The standalone PL/EN map uses its own editorial framework associations.
// Never substitute CyberLAB issuer mappings or add a new association implicitly.
import assert from 'node:assert/strict'
import { readFileSync, writeFileSync } from 'node:fs'
import { pathToFileURL } from 'node:url'
import guides from '../data/syllabi/crosswalks.json' with { type: 'json' }
import assessments from '../data/syllabi/roadmap-assessments.json' with { type: 'json' }
import { find } from '../src/catalog.ts'

const page = new URL('../public/roadmap.html', import.meta.url)
const block = /<script id="data" type="application\/json">([\s\S]+?)<\/script>/
const unique = (values) => [...new Set(values)]
const codes = (s) => [...s.k, ...s.direct]

export function readMap(html = readFileSync(page, 'utf8')) {
  return JSON.parse(html.match(block)[1])
}

function topicReferences(items) {
  // A reused topic has one knowledge ID common to all its occurrences.
  // Some sections list this ID directly. Never duplicate a direct association.
  const possible = new Map(), roles = new Map()
  for (const { focus, evidence } of items) {
    for (const s of evidence.sections) {
      for (const t of s.topics) {
        const ids = s.topics.length === 1 && s.k.length === 1 ? s.k : codes(s).filter(k => k.startsWith('K'))
        possible.set(t, (possible.get(t) ?? ids).filter(k => ids.includes(k)))
        const key = focus + '/' + t
        const hits = Object.keys(s.roles).filter(r => s.roles[r].includes(t))
        assert.equal(hits.length, 1, key)
        if (roles.has(key)) assert.equal(roles.get(key), hits[0], key)
        roles.set(key, hits[0])
      }
    }
  }
  // The revised syllabi add reviewed contexts to the original snapshot.
  // Keep the existing associations for the same topic in other job profiles.
  for (const [key, role] of Object.entries({
    'Cyber Incident Responder/ai-testing': 'Cyber Incident Responder',
    'Cyber Incident Responder/api': 'Cybersecurity Implementer',
    'Cyber Incident Responder/privacy': 'Cyber Legal, Policy & Compliance Officer',
    'Cyber Incident Responder/wireless': 'Cybersecurity Implementer',
    'Cybersecurity Researcher/zero-trust': 'Cybersecurity Architect'
  })) {
    if (roles.has(key)) assert.equal(roles.get(key), role, key)
    roles.set(key, role)
  }
  function mapped(topic) {
    const ids = possible.get(topic)
    assert.equal(ids?.length, 1, 'Review roadmap NICE association for ' + topic)
    return ids[0]
  }
  const knowledge = (topics, direct) => unique(topics.map(mapped)).filter(id => !direct.includes(id)).sort()
  for (const item of items) {
    for (const s of item.evidence.sections)
      assert.deepEqual(knowledge(s.topics, s.direct), s.k, 'Review section ' + s.title)
  }
  return { knowledge, roles }
}

export function evidence(item) {
  const sections = item.evidence.sections
  const all = unique(sections.flatMap(codes))
  const ids = prefix => all.filter(k => k.startsWith(prefix))
  return [item.topics, ids('K'), unique(sections.flatMap(s => Object.keys(s.roles))), ids('S'), ids('T'), all]
}

const manual = new Set(['cisco-ccie-security', 'giac-gawn', 'offsec-osed'])
const excluded = new Set(['microsoft-sc-100', 'lf-cks'])
const specialist = new Set([
  'ot', 'ot-risk', 'cloud', 'web', 'pentest', 'ad-review', 'ai-testing', 'containers',
  'privacy-program', 'devsecops', 'code-review', 'malware', 'reverse', 'forensics', 'wifi-test',
  'eu-privacy', 'us-privacy',
])
const rank = (a, b) => b[2][0] - a[2][0] || b[2][1] - a[2][1] || b[2][2] - a[2][2] || a[3] - b[3]
const byCost = (a, b) => a[3] - b[3] || rank(a, b)

// Intersect once per target and candidate. The union of two masks counts shared items once.
function overlap(a, b) {
  let total = 0
  for (let k = 0; k < a.length; k++) {
    let bits = a[k] | b[k]
    while (bits) {
      bits &= bits - 1
      total++
    }
  }
  return total
}

export function summary(items) {
  const dimensions = items.map(evidence)
  const fees = items.map(c => Math.round(c.usd * 100))
  return items.map((target, t) => {
    assert.equal(target.target, t, target.slug)
    const totals = dimensions[t].map(ids => ids.length)
    const required = target.topics.filter(x => specialist.has(x))
    const hits = dimensions.map(row => row.map((values, dim) => {
      const mask = new Uint32Array(Math.ceil(totals[dim] / 32))
      for (const v of values) {
        const pos = dimensions[t][dim].indexOf(v)
        if (pos !== -1) mask[pos >>> 5] |= 1 << (pos % 32)
      }
      return mask
    }))
    const same = items.map(c => c.domainId === target.domainId)
    const eligible = items.map(c => c.usd > 0 && !excluded.has(c.slug) &&
      (c.tier !== 'foundational' || target.tier === 'foundational'))
    const budget = !manual.has(target.slug) && totals[0] >= 5
    const single = hits.map(m => overlap(m[0], m[0]))
    // Overall single and pair, then their lower-cost counterparts.
    const best = [null, null, null, null]
    for (let i = 0; i < items.length; i++) {
      if (i === t) continue
      for (let j = i; j < items.length; j++) {
        if (j === t) continue
        const pair = j !== i, idx = Number(pair), price = fees[i] + (pair ? fees[j] : 0)
        const h = hits[i].map((mask, d) => overlap(mask, hits[j][d]))
        const row = [i, pair ? j : null, h, price]
        if (!best[idx] || rank(row, best[idx]) < 0) best[idx] = row
        if (!budget || price >= fees[t] || !eligible[i] || !eligible[j] || !(same[i] || same[j])) continue
        if (!h[2] || h[0] * 5 < totals[0] * 4 || h[1] * 5 < totals[1] * 4 || h[5] * 10 < totals[5] * 7) continue
        if (pair && (Math.min(single[i], single[j]) < 2 || h[0] <= Math.max(single[i], single[j]))) continue
        if (required.some(x => !items[i].topics.includes(x) && !items[j].topics.includes(x))) continue
        if (!best[idx + 2] || byCost(row, best[idx + 2]) < 0) best[idx + 2] = row
      }
    }
    return best
  })
}

export function synchronize(data) {
  const { knowledge, roles } = topicReferences(data.items)
  const targets = new Set(guides.map(p => p.candidate))
  for (const item of data.items) {
    const { slug, evidence, focus } = item
    const record = find(slug)
    if (targets.has(slug)) {
      assert.equal(record.evidence.edition, evidence.edition)
      assert.equal(record.evidence.sections.length, evidence.sections.length)
      for (const [i, s] of evidence.sections.entries()) {
        const { title, topics } = record.evidence.sections[i]
        assert.ok(s.topics.every(t => topics.includes(t)), 'Review removed topics in ' + s.title)
        const grouped = Object.fromEntries(Object.entries(s.roles).filter(([, values]) => !values.length))
        for (const topic of topics) {
          const role = roles.get(focus + '/' + topic)
          assert.ok(role, 'Review ECSF context for ' + slug + ' / ' + topic)
          ;(grouped[role] ??= []).push(topic)
        }
        // Explicit editorial associations require evidence for the named section.
        // Keep any pre-existing, independently reviewed associations.
        const existing = s.direct.filter(id => !s.examples?.[id])
        const examples = {}
        for (const [id, goals, note] of assessments[slug] ?? []) {
          if (!goals[0].startsWith((i + 1) + '.')) continue
          assert.ok(data.nice[id] && note.trim() && !examples[id], slug + ' / ' + id)
          for (const goal of goals)
            assert.ok(record.evidence.sections[i].objectives.some(o => o.id === goal), slug + ' / ' + goal)
          examples[id] = goals
        }
        const direct = unique([...existing, ...Object.keys(examples)]).sort()
        s.direct = direct
        if (Object.keys(examples).length) s.examples = examples
        else delete s.examples
        Object.assign(s, { title, topics, roles: grouped, k: knowledge(topics, direct) })
      }
      item.topics = unique(evidence.sections.flatMap(s => s.topics))
    }
    assert.deepEqual(item.topics, record.topics, slug)
  }
  data.guides = guides.map(g => ({
    target: g.target, candidate: g.candidate, scopeNote: g.scopeNote ?? null, objectives: g.sections.map(row => row.ids),
  }))
  data.summary = summary(data.items)
  return data
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const html = readFileSync(page, 'utf8')
  const original = readMap(html)
  const next = synchronize(structuredClone(original))
  if (process.argv.includes('--check')) assert.deepEqual(next, original, 'Run node scripts/roadmap.mjs')
  else {
    const json = JSON.stringify(next).replaceAll('<', '\\u003c')
    writeFileSync(page, html.replace(block, () => '<script id="data" type="application/json">' + json + '</script>'))
  }
}
