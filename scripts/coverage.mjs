import { readFile, writeFile } from 'node:fs/promises'
import { buildSummary } from '../src/rankings.ts'
const file = new URL('../data/syllabi/results.json', import.meta.url)
const rows = buildSummary()
const report = '[\n' + rows.map((x) => '  ' + JSON.stringify(x)).join(',\n') + '\n]\n'
if (process.argv.includes('--check')) {
  if ((await readFile(file, 'utf8')) !== report)
    throw Error('Coverage summary changed. Run node scripts/coverage.mjs.')
} else await writeFile(file, report)
console.log(
  rows.length,
  'profiles,',
  rows.filter((r) => r.hits === r.count).length,
  'full single matches,',
  rows.filter((r) => r.combined === r.count).length,
  'full pair matches,',
  rows.filter((r) => r.combined > r.hits).length,
  'improved by combining.',
)
