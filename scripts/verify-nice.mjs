import { readFileSync } from 'node:fs'
import assert from 'node:assert/strict'
import cyberlab from '../data/syllabi/cyberlab.json' with { type: 'json' }
import examples from '../data/syllabi/references.json' with { type: 'json' }

const [path] = process.argv.slice(2)
if (!path) throw Error('Provide the path to the NICE Framework Components 2.2.0 JSON file.')
const official = JSON.parse(readFileSync(path, 'utf8'))
assert.equal(official.documents[0].version, '2.2.0')
const statements = new Map(
  official.elements
    .filter((r) => ['knowledge', 'skill', 'task'].includes(r.element_type))
    .map((r) => [r.element_identifier, r.text]),
)
const ids = new Set()
const roles = new Set()
const objectives = cyberlab.flatMap((c) => c.sections.flatMap((s) => s.objectives))
for (const row of objectives) {
  for (const id of row.nice) {
    assert.ok(statements.has(id), id)
    ids.add(id)
  }
  assert.equal(new Set(row.nice).size, row.nice.length)
  for (const role of row.ecsf) roles.add(role)
}
for (const { id, statement } of Object.values(examples)) {
  assert.ok(statements.has(id), id)
  assert.equal(statements.get(id), statement)
}
console.log({
  officialStatements: statements.size,
  examples: Object.keys(examples).length,
  objectives: objectives.length,
  uniqueIds: ids.size,
  niceLinks: objectives.reduce((n, o) => n + o.nice.length, 0),
  ecsfLinks: objectives.reduce((n, o) => n + o.ecsf.length, 0),
  distinctRoleNames: roles.size,
})
