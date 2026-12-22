import { readFile, writeFile } from 'node:fs/promises'
import { fx, priceText, providers, records, reviewed } from '../src/catalog.ts'

const target = new URL('../docs/stage-03/prices.md', import.meta.url)
const escapeCell = (text) => text.replace(/\s+/g, ' ').replace(/[\\|[\]*_<>]/g, '\\$&')
const link = (label, url) => `[${escapeCell(label)}](${url.replaceAll('(', '%28').replaceAll(')', '%29')})`
const original = (row) =>
  row.currency +
  ' ' +
  row.amount.toLocaleString('en-US', {
    minimumFractionDigits: Number.isInteger(row.amount) ? 0 : 2,
  })
const converted = [...new Set(records.map((row) => row.currency))].filter(
  (code) => code !== 'USD' && code !== 'PLN',
)
const rates = ['USD', ...converted.sort()].map((code) => `1 ${code} = ${fx.pln[code]} PLN`)
const index = providers.map(({ id }) =>
  link(
    id,
    '#' +
      id
        .toLowerCase()
        .replace(/[^a-z0-9 -]/g, '')
        .replaceAll(' ', '-'),
  ),
)

const lines = [
  '# Cyber Certification Atlas · Exam prices',
  '',
  `**${records.length} credentials from ${providers.length} providers** · Catalog snapshot ${reviewed}`,
  '',
  'Select a credential to open its official page or a USD price to check the fee with the provider. A separate syllabus link appears when the provider publishes the scope on another page or section.',
  '',
  'Compare the terms before budgeting. Some prices include training, labs or multiple attempts. Taxes, prerequisites, application fees and renewals can increase the total. Check the price for your region before booking.',
  '',
  `**≈** marks estimates using ${link('NBP table ' + fx.table, fx.source)} of ${fx.date}. Rates used are ${rates.join(', ')}. We convert the original fee to PLN and divide by the USD rate. We round CyberLAB Academy fees to the nearest dollar and other estimates to the nearest cent.`,
  '',
  '## Find a provider',
  '',
  index.join(' · '),
]

for (const { id } of providers) {
  lines.push('', '## ' + id, '')
  if (id === 'IAPP') {
    lines.push(
      'The [maintenance fee](https://store.iapp.org/certification-maintenance-fee/) is shared across IAPP credentials. [Membership](https://iapp.org/certify/stay-certified) covers it. The AIGP nonmember price includes the initial fee.',
      '',
    )
  }
  if (id === 'ISC2') {
    lines.push(
      'ISC2 requires [one annual maintenance fee](https://www.isc2.org/policies-procedures/amfs-overview) across credentials. New members pay the first fee before certification.',
      '',
    )
  }
  const group = records.filter((row) => row.provider === id)
  const showOriginal = group.some((row) => row.currency !== 'USD')
  const headings = ['Credential', 'USD · fee source', ...(showOriginal ? ['Original fee'] : []), 'Terms']
  lines.push(
    '| ' + headings.join(' | ') + ' |',
    '| ' + headings.map((_, i) => (i === 1 ? '---:' : '---')).join(' | ') + ' |',
  )
  for (const row of group) {
    const abbreviation = /^[A-Z0-9+/-]+$/.test(row.label) && !row.name.includes(row.label)
    const name = abbreviation ? `${row.name} (${row.label})` : row.name
    const title = [link(name, row.profile)]
    if (row.exam && !name.includes(row.exam)) title.push(escapeCell(row.exam))
    if (row.syllabus !== row.profile) title.push(link('Syllabus', row.syllabus))
    const cells = [title.join(' · '), link(priceText(row), row.priceUrl)]
    if (showOriginal) cells.push(original(row))
    cells.push(escapeCell(row.priceNote))
    lines.push('| ' + cells.join(' | ') + ' |')
  }
}

const markdown = lines.join('\n') + '\n'
if (process.argv.includes('--check')) {
  if ((await readFile(target, 'utf8')) !== markdown) {
    throw new Error('The price guide differs from the catalog. Run node scripts/prices.mjs to update it.')
  }
  console.log(`Price guide matches all ${records.length} credentials.`)
} else {
  await writeFile(target, markdown)
  console.log(`Updated the price guide for ${records.length} credentials.`)
}
