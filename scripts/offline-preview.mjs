import { readFileSync, readdirSync, writeFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { records, find, reviewed, signedDate } from '../src/catalog.ts'
import { buildSummary } from '../src/rankings.ts'
import { percent } from '../src/metrics.ts'
import summary from '../data/syllabi/results.json' with { type: 'json' }

const [output] = process.argv.slice(2)
if (!output || !output.endsWith('.html')) throw Error('Provide an output path ending in .html')
if (JSON.stringify(buildSummary()) !== JSON.stringify(summary))
  throw Error('Regenerate results before creating the preview.')
const folder = new URL('../dist/', import.meta.url)
const files = readdirSync(new URL('assets/', folder))
const read = (path) => readFileSync(new URL(path, folder), 'utf8')
function asset(ext) {
  const names = files.filter((name) => name.endsWith('.' + ext))
  if (names.length !== 1) throw Error('The offline preview expects one ' + ext + ' asset')
  return names[0]
}
const font = asset('woff2')
const bytes = readFileSync(new URL('assets/' + font, folder)).toString('base64')
const css = read('assets/' + asset('css')).replace(
  '/cyber-certification-atlas/assets/' + font,
  'data:font/woff2;base64,' + bytes,
)
const js = read('assets/' + asset('js'))
if (/<\/script/i.test(js) || /<\/style/i.test(css)) throw Error('Unexpected raw closing element')
const esc = (x) => x.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('"', '&quot;')
function caption(slug) {
  const c = find(slug)
  return (
    '<a href="' +
    esc(c.evidence.url) +
    '">' +
    esc(c.label) +
    '</a><small>' +
    esc(c.provider) +
    ' · ' +
    (c.evidence.kind === 'outline' ? 'Outline / course' : 'Exam requirements') +
    '</small>'
  )
}
const rows = summary
  .map(
    (r) =>
      '<tr><th scope="row">' +
      caption(r.slug) +
      '</th>' +
      '<td><b>' +
      percent(r.hits, r.count) +
      ' · ' +
      r.hits +
      '/' +
      r.count +
      '</b>' +
      caption(r.single) +
      '</td>' +
      '<td><b>' +
      percent(r.combined, r.count) +
      ' · ' +
      r.combined +
      '/' +
      r.count +
      '</b>' +
      caption(r.first) +
      ' + ' +
      caption(r.second) +
      '</td></tr>',
  )
  .join('\n')
// Keep an immediately readable, self-contained result table when scripts are disabled in a viewer.
const fallback = `<article id="static-results" style="max-width:1100px;width:95%;margin:30px auto">
<h1 style="font-size:26px">Cyber Certification Atlas · Syllabus coverage</h1>
<p>Private review · ${signedDate(reviewed)} · ${records.length} targets. Open this file in a browser with JavaScript to explore all alternatives.</p>
<p style="margin:15px 0">Each column gives one top result. The percentage counts mapped target topics found in one alternative or the union of a pair. It does not measure exam equivalence. General outlines and unclassified content can limit accuracy. Select a credential to open the cited material.</p>
<p style="margin:15px 0">NICE 2.2.0 provides examples of knowledge, skills and tasks. ECSF provides role context. Neither adds points. The interactive view shows separate identifier overlaps for comparisons within CyberLAB.</p>
<table style="width:100%;table-layout:fixed"><thead><tr style="background:#193149;color:white"><th>Target</th><th>Highest single coverage</th><th>Highest pair coverage</th></tr></thead><tbody>${rows}</tbody></table>
</article>`
const extra =
  '#static-results th,#static-results td{padding:10px 6px;vertical-align:top;text-align:left;border-bottom:1px solid #ccd9e1;overflow-wrap:anywhere}#static-results b,#static-results small{display:block}#static-results a{color:#08615a;text-decoration:underline}#static-results tr{break-inside:avoid}'
const result = read('index.html')
  .replace(
    /<script type="module" crossorigin src="[^"]+"><\/script>/,
    () => '<script type="module">if(!location.hash)location.replace("#/coverage");\n' + js + '</script>',
  )
  .replace(/<link rel="stylesheet" crossorigin href="[^"]+">/, () => '<style>' + css + extra + '</style>')
  .replace('<div id="root"></div>', () => '<div id="root">' + fallback + '</div>')
  .replace(/<noscript>.*?<\/noscript>/, '')
  .replace('<title>Certification roadmap', '<title>Syllabus coverage')
if (!result.includes(fallback) || !result.includes(js) || !result.includes(bytes))
  throw Error('Incomplete offline file')
const notices = read('third-party-notices.txt').replaceAll('--', '—')
writeFileSync(resolve(output), result + '\n<!--\n' + notices + '\n-->\n')
