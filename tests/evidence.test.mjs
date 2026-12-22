import test from 'node:test'
import assert from 'node:assert/strict'
import { find, issuer, issuerUrl, records, topicNames } from '../src/catalog.ts'
import international from '../data/syllabi/international.json' with { type: 'json' }
import academy from '../data/syllabi/cyberlab.json' with { type: 'json' }
import references from '../data/syllabi/references.json' with { type: 'json' }

const niceId = /^[KST]\d{4}$/
const roles = new Set(Object.values(references).map((r) => r.role))

test('all mapped topics trace to issuer sections, including any supplementary sources', () => {
  assert.equal(academy.length, 24)
  assert.equal(international.length, 111)
  const sources = [...international, ...academy]
  assert.equal(new Set(sources.map((s) => s.slug)).size, 135)
  assert.equal(sources.filter((s) => s.kind === 'objectives').length, 115)
  assert.equal(sources.filter((s) => s.kind === 'outline').length, 20)
  for (const source of sources) {
    const item = find(source.slug)
    assert.equal(item.evidence, source, source.slug)
    assert.equal(item.syllabus, source.url)
    if (source.examUrl) {
      assert.equal(issuerUrl(item.provider, source.examUrl), source.examUrl)
      assert.notEqual(source.url, source.examUrl)
    }
    assert.ok(source.edition.trim(), source.slug)
    if (source.kind === 'outline') assert.ok(source.note.trim(), source.slug)
    const { sections } = source
    assert.ok(sections.length > 0, source.slug)
    assert.equal(new Set(sections.map((s) => s.title.trim())).size, sections.length, source.slug)
    for (const section of sections) {
      assert.ok(section.title.trim(), source.slug)
      assert.equal(section.topics.length, new Set(section.topics).size, source.slug)
      for (const topic of section.topics) assert.ok(Object.hasOwn(topicNames, topic), topic)
    }
    // Unmapped sections contribute nothing, and repeated subjects across sections count once.
    const mapped = new Set(sections.flatMap((s) => s.topics))
    assert.equal(item.topics.length, mapped.size)
    assert.deepEqual(new Set(item.topics), mapped, source.slug)
  }
})

test('all 927 CyberLAB objectives preserve the published numbering and complete issuer declarations', () => {
  let count = 0
  for (const source of academy) {
    const item = find(source.slug)
    assert.equal(item.provider, issuer)
    const objectives = source.sections.flatMap((section) => section.objectives)
    assert.equal(objectives.length, item.objectives, source.slug)
    count += objectives.length
    for (const [i, section] of source.sections.entries()) {
      assert.ok(section.objectives.length, source.slug)
      for (const [j, objective] of section.objectives.entries()) {
        assert.equal(objective.id, `${i + 1}.${j + 1}`, source.slug)
        assert.ok(objective.nice.length && objective.ecsf.length, source.slug)
        for (const id of objective.nice) assert.match(id, niceId, source.slug)
        for (const role of objective.ecsf) assert.ok(roles.has(role), role)
        assert.equal(new Set(objective.topics).size, objective.topics.length, source.slug)
      }
      const topics = section.objectives.flatMap((o) => o.topics)
      assert.deepEqual(new Set(topics), new Set(section.topics), source.slug)
    }
    for (const key of ['nice', 'ecsf']) {
      const distinct = new Set(objectives.flatMap((o) => o[key]))
      assert.deepEqual(item[key], [...distinct].sort(), source.slug)
    }
  }
  assert.equal(count, 927)
})

test('every skill has illustrative framework references that do not create issuer declarations', () => {
  assert.deepEqual(Object.keys(references).sort(), Object.keys(topicNames).sort())
  assert.equal(roles.size, 12)
  for (const { id, statement, role } of Object.values(references)) {
    assert.match(id, niceId)
    assert.ok(statement.trim() && role.trim(), id)
  }
  for (const item of records.filter((c) => c.provider !== issuer)) {
    assert.deepEqual(item.nice, [], item.slug)
    assert.deepEqual(item.ecsf, [], item.slug)
  }
})

test('current CISSP and SC-200 exam scope stays separate from announced 2027 revisions', () => {
  const cissp = find('isc2-cissp')
  assert.match(cissp.evidence.edition, /2024-04-15/)
  assert.match(find('microsoft-sc-200').evidence.edition, /2026-10-21/)
  for (const item of records.filter((c) => c.provider === 'ISC2')) {
    assert.match(item.evidence.examUrl, /ISC2-Exam-Guidance\.pdf#page=\d+$/)
    assert.ok(
      item.evidence.sections.some((s) => s.title.startsWith('AI guidance')),
      item.slug,
    )
    assert.match(item.evidence.note, /1 September 2026/)
  }
  assert.ok(cissp.evidence.sections.some((s) => s.title.includes('D6') && s.topics.includes('ai-testing')))
})
