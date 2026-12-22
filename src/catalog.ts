import inventory from '../data/drafts/cyberlab-inventory.json' with { type: 'json' }

export const tiers = ['foundational', 'professional', 'specialist'] as const
export type Tier = (typeof tiers)[number]

// Broad rows keep the small preview legible. Retain the source domain for filters and profiles.
export const areas = [
  { title: 'Security engineering', domains: ['security-architecture', 'identity-access-management'] },
  { title: 'Application security', domains: ['penetration-testing', 'application-security'] },
  { title: 'AI security', domains: ['ai-security'] },
  { title: 'Networks & cloud', domains: ['network-security', 'cloud-security', 'ot-ics-security'] },
  { title: 'Security operations', domains: ['security-operations'] },
  { title: 'Threats & response', domains: ['digital-forensics', 'threat-intelligence', 'incident-response'] },
  { title: 'Risk & audit', domains: ['cyber-risk-management', 'cybersecurity-audit'] },
  { title: 'General security', domains: ['cybersecurity-foundations'] },
]

const domainLabels: Record<string, string> = {
  'cybersecurity-foundations': 'Cybersecurity Foundations',
  'network-security': 'Network Security',
  'application-security': 'Application Security',
  'identity-access-management': 'Identity & Access Management',
  'cloud-security': 'Cloud Security',
  'ot-ics-security': 'OT / ICS Security',
  'security-operations': 'Security Operations',
  'incident-response': 'Incident Response',
  'digital-forensics': 'Digital Forensics',
  'security-architecture': 'Security Architecture',
  'penetration-testing': 'Penetration Testing',
  'threat-intelligence': 'Threat Intelligence',
  'cyber-risk-management': 'Cyber Risk Management',
  'cybersecurity-audit': 'Cybersecurity Audit',
  'ai-security': 'AI Security',
}

function issuerUrl(value: string) {
  const url = new URL(value)
  if (url.origin !== 'https://thegenesisera.com' || url.username || url.password)
    throw new Error('Invalid issuer URL in the CyberLAB preview')
  return url.href
}

function isTier(value: string): value is Tier {
  return tiers.some((t) => t === value)
}

// Preview-only adapter. No direct Academy or database integration.
export const records = inventory.records.map((row) => {
  const tier = row.providerTier
  const domain = domainLabels[row.proposedPrimaryDomain]
  if (!isTier(tier) || !domain) throw new Error('Unrecognized preview category')
  return {
    slug: row.slug,
    name: row.name,
    label: row.name.replace(/^CyberLAB Certified /, ''),
    provider: row.provider,
    tier,
    domain,
    domainId: row.proposedPrimaryDomain,
    objectives: row.statedObjectiveCount,
    reviewed: row.sourceReview.date,
    profile: issuerUrl(row.profileUrl),
    syllabus: issuerUrl(row.syllabusUrl),
  }
})

export type Credential = (typeof records)[number]
export const find = (slug: string) => records.find((c) => c.slug === slug)
export const domains = [...new Set(records.map((c) => c.domainId))]
  .map((id) => ({ id, label: domainLabels[id]! }))
  .sort((a, b) => a.label.localeCompare(b.label, 'en'))
export const titleCase = (s: string) => s.charAt(0).toUpperCase() + s.slice(1)
export const signedDate = (s: string) =>
  new Date(s).toLocaleDateString('en-GB', {
    timeZone: 'UTC',
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  })

export function filterCatalog(source: Credential[], query: string, domain: string, tier: string) {
  const words = query.toLowerCase().trim().split(/\s+/)
  return source.filter((c) => {
    const text = [c.name, c.domain, c.provider, c.tier].join(' ').toLowerCase()
    return (
      (!domain || domain === c.domainId) &&
      (!tier || c.tier === tier) &&
      words.every((word) => text.includes(word))
    )
  })
}
