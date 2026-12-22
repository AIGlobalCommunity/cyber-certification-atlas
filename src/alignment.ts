import { byIssuer, type Credential } from './catalog.ts'

export const method = '0.4'

// These are selected syllabus topics. Never cast them to assessed depth.
export function compareTopics(target: Credential, candidate: Credential) {
  const overlap = target.topics.filter((id) => candidate.topics.includes(id))
  return {
    overlap,
    unconfirmed: target.topics.filter((id) => !candidate.topics.includes(id)),
    additional: candidate.topics.filter((id) => !target.topics.includes(id)),
  }
}

export function related(target: Credential, catalog: Credential[]) {
  return catalog
    .filter((c) => c.slug !== target.slug)
    .map((candidate) => ({ candidate, ...compareTopics(target, candidate) }))
    .filter(
      ({ candidate, overlap }) =>
        overlap.length >= 3 || (overlap.length >= 1 && candidate.domainId === target.domainId),
    )
    .sort((a, b) => b.overlap.length - a.overlap.length || byIssuer(a.candidate, b.candidate))
}

// Kept separate from topic discovery until editorial approval of objective-level mappings.
type Requirement = { id: string; depth: 1 | 2 | 3; weight: number; critical: boolean; evidence: string }
type Finding = { depth: 0 | 1 | 2 | 3 | null; evidence: string }
type Review = {
  scopeApproved: boolean
  bothEditionsCurrent: boolean
  assessmentCompatible: boolean
  independentReview: boolean
}
export function coverage(target: Requirement[], findings: Record<string, Finding>, review: Review) {
  if (
    review?.scopeApproved !== true ||
    !Array.isArray(target) ||
    !target.length ||
    !findings ||
    typeof findings !== 'object' ||
    Array.isArray(findings) ||
    [review.bothEditionsCurrent, review.independentReview, review.assessmentCompatible].some(
      (x) => typeof x !== 'boolean',
    )
  )
    return null
  let total = 0,
    matched = 0,
    known = 0
  const seen = new Set<string>()
  const gaps: string[] = [],
    partial: string[] = [],
    unknown: string[] = [],
    blockers: string[] = []
  for (const requirement of target) {
    if (!requirement || typeof requirement.id !== 'string' || typeof requirement.evidence !== 'string')
      return null
    const { id, depth, weight, critical, evidence } = requirement
    if (
      !id.trim() ||
      id.trim() !== id ||
      seen.has(id) ||
      !evidence.trim() ||
      !Number.isFinite(weight) ||
      weight <= 0 ||
      ![1, 2, 3].includes(depth) ||
      typeof critical !== 'boolean'
    )
      return null
    seen.add(id)
    total += weight
    const finding = Object.hasOwn(findings, id) ? findings[id] : undefined
    if (
      Object.hasOwn(findings, id) &&
      (!finding ||
        typeof finding.evidence !== 'string' ||
        !finding.evidence.trim() ||
        ![null, 0, 1, 2, 3].includes(finding.depth))
    )
      return null
    const d = finding?.depth ?? null
    if (critical && (d === null || d < depth)) blockers.push(id)
    if (d === null) {
      unknown.push(id)
      continue
    }
    if (d === 0) gaps.push(id)
    else if (d < depth) partial.push(id)
    known += weight
    matched += weight * Math.min(1, d / depth)
  }
  if (!Number.isFinite(total) || Object.keys(findings).some((id) => !seen.has(id))) return null
  const L = 100 * (matched / total),
    U = Math.min(100, L + 100 * ((total - known) / total)),
    E = 100 * (known / total)
  const display = review.independentReview && review.bothEditionsCurrent && E >= 90
  return {
    L,
    U,
    E,
    gaps,
    partial,
    unknown,
    blockers,
    display,
    eligible: display && L >= 75 && !blockers.length && review.assessmentCompatible,
  }
}
