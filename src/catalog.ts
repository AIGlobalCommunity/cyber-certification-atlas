import inventory from '../data/drafts/cyberlab-inventory.json' with { type: 'json' }
import external from '../data/stage-03/international.json' with { type: 'json' }
import local from '../data/stage-03/cyberlab.json' with { type: 'json' }
import topics from '../data/stage-03/topics.json' with { type: 'json' }
import hosts from '../data/stage-03/issuers.json' with { type: 'json' }

import programs from '../data/syllabi/international.json' with { type: 'json' }
import academyPrograms from '../data/syllabi/cyberlab.json' with { type: 'json' }

export type Objective = { id: string; nice: string[]; ecsf: string[]; topics: string[] }
export type Evidence = {
  slug: string
  url: string
  examUrl?: string
  kind: string
  edition: string
  note: string
  sections: { title: string; topics: string[]; objectives?: Objective[] }[]
}
const reports: Evidence[] = [...programs, ...academyPrograms]
const evidenceBySlug = new Map(reports.map((item) => [item.slug, item]))
if (reports.length !== evidenceBySlug.size || reports.length !== external.length + local.length)
  throw Error('Incorrect source register')
export const topicNames: Record<string, string> = topics
export const reviewed = '2026-12-22'
export const issuer = 'CyberLAB Academy'
export const tiers = ['foundational', 'professional', 'specialist'] as const
export const fx = {
  source: 'https://api.nbp.pl/api/exchangerates/tables/a/2026-12-22/?format=json',
  table: '248/A/NBP/2026',
  date: '2026-12-22',
  pln: { USD: 4.1351, PLN: 1, GBP: 5.2874, EUR: 4.4316 } as Record<string, number>,
}

export const priceBands = [
  { id: 'low', label: 'Under $300', color: 'foundational' },
  { id: 'mid', label: '$300–$599.99', color: 'professional' },
  { id: 'high', label: '$600 and up', color: 'specialist' },
]

const domainLabels: Record<string, string> = {
  'cybersecurity-foundations': 'Cybersecurity Foundations',
  'security-operations': 'Security Operations',
  'network-security': 'Network Security',
  'cloud-security': 'Cloud Security',
  'identity-access-management': 'Identity & Access Management',
  'ai-security': 'AI Security',
  'application-security': 'Application Security',
  devsecops: 'DevSecOps',
  'security-architecture': 'Security Architecture',
  'ot-ics-security': 'OT / ICS Security',
  'penetration-testing': 'Penetration Testing',
  'vulnerability-management': 'Vulnerability Management',
  'threat-hunting': 'Threat Hunting',
  'incident-response': 'Incident Response',
  'digital-forensics': 'Digital Forensics',
  'threat-intelligence': 'Threat Intelligence',
  'cyber-risk-management': 'Cyber Risk Management',
  'governance-compliance': 'Governance & Compliance',
  'cybersecurity-audit': 'Cybersecurity Audit',
  'data-security-privacy': 'Data Security & Privacy',
}
const origins: Record<string, string[]> = hosts
export function issuerUrl(provider: string, value: string) {
  const url = new URL(value)
  if (
    url.protocol !== 'https:' ||
    url.username ||
    url.password ||
    url.port ||
    !Object.hasOwn(origins, provider) ||
    !origins[provider]!.includes(url.hostname)
  )
    throw new Error('Unapproved issuer URL for ' + provider)
  return url.href
}
export function convertUSD(amount: number, currency: string, precision: 'dollar' | 'cent' = 'cent') {
  const rate = fx.pln[currency]
  if (!Number.isFinite(amount) || amount < 0 || !rate || !Number.isFinite(rate))
    throw new Error('Missing or invalid fee / currency')
  const scale = precision === 'dollar' ? 1 : 100
  return Math.round((scale * amount * rate) / fx.pln.USD!) / scale
}
export function band(usd: number) {
  return usd < 300 ? 'low' : usd < 600 ? 'mid' : 'high'
}
export function dollars(usd: number) {
  return usd.toLocaleString('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: Number.isInteger(usd) ? 0 : 2,
  })
}
export function priceText(item: { usd: number; currency: string }) {
  return (item.currency === 'USD' ? '' : '≈') + dollars(item.usd)
}
type Source = {
  slug: string
  name: string
  provider: string
  label: string
  domainId: string
  profile: string
  syllabus: string
  amount: number
  currency: string
  priceUrl: string
  priceNote: string
  exam: string | null
}

function credential(row: Source, tier: string = '', objectives: number | null = null) {
  const { provider, domainId } = row
  const evidence = evidenceBySlug.get(row.slug)
  if (!evidence || evidence.url !== row.syllabus || !['objectives', 'outline'].includes(evidence.kind))
    throw Error('Missing syllabus for ' + row.slug)
  if (evidence.examUrl) issuerUrl(provider, evidence.examUrl)
  const topics = [...new Set(evidence.sections.flatMap((s) => s.topics))]
  const objectivesList = evidence.sections.flatMap((s) => s.objectives ?? [])
  const nice = [...new Set(objectivesList.flatMap((o) => o.nice))].sort()
  const ecsf = [...new Set(objectivesList.flatMap((o) => o.ecsf))].sort()
  if (
    !Object.hasOwn(domainLabels, domainId) ||
    !topics.length ||
    new Set(topics).size !== topics.length ||
    topics.some((id) => !Object.hasOwn(topicNames, id))
  )
    throw new Error('Invalid mapping for ' + row.slug)
  return {
    ...row,
    topics,
    evidence,
    nice,
    ecsf,
    tier,
    objectives,
    reviewed,
    domain: domainLabels[domainId]!,
    usd: convertUSD(row.amount, row.currency, provider === issuer ? 'dollar' : 'cent'),
    profile: issuerUrl(provider, row.profile),
    syllabus: issuerUrl(provider, row.syllabus),
    priceUrl: issuerUrl(provider, row.priceUrl),
  }
}
export type Credential = ReturnType<typeof credential>
const academy = inventory.records.map((row) => {
  const details = local.find((item) => item.slug === row.slug)
  if (!details || !tiers.some((t) => t === row.providerTier)) throw new Error('Incomplete inventory')
  return credential(
    {
      ...details,
      name: row.name,
      provider: row.provider,
      label: row.name.replace(/^CyberLAB Certified /, ''),
      domainId: row.proposedPrimaryDomain,
    },
    row.providerTier,
    row.statedObjectiveCount,
  )
})
export const byIssuer = (a: Credential, b: Credential) =>
  a.provider.localeCompare(b.provider, 'en') ||
  a.label.localeCompare(b.label, 'en') ||
  a.slug.localeCompare(b.slug, 'en')
export const records = [...academy, ...external.map((row) => credential(row))].sort(byIssuer)
export const find = (slug: string) => records.find((c) => c.slug === slug)
export const providers = [...new Set(records.map((c) => c.provider))].map((id) => ({ id, label: id }))
export const domains = Object.entries(domainLabels)
  .filter(([id]) => records.some((c) => c.domainId === id))
  .map(([id, label]) => ({ id, label }))
export const titleCase = (s: string) => s.charAt(0).toUpperCase() + s.slice(1)
export const signedDate = (s: string) =>
  new Date(s).toLocaleDateString('en-GB', {
    timeZone: 'UTC',
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  })

export function filterCatalog(
  source: Credential[],
  query: string,
  domain: string,
  tier: string,
  provider = '',
  price = '',
  skill = '',
) {
  const words = query.toLowerCase().trim().split(/\s+/)
  return source.filter((c) => {
    const text = [
      c.label,
      c.name,
      c.domain,
      c.provider,
      c.exam,
      c.tier,
      ...c.topics.map((id) => topicNames[id]),
    ]
      .join(' ')
      .toLowerCase()
    return (
      (!domain || domain === c.domainId) &&
      (!tier || c.tier === tier) &&
      (!provider || provider === c.provider) &&
      (!price || band(c.usd) === price) &&
      (!skill || c.topics.includes(skill)) &&
      words.every((word) => text.includes(word))
    )
  })
}
