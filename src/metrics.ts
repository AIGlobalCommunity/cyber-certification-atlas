import { type Credential } from './catalog.ts'

export function percent(n: number, d: number) {
  if (!Number.isInteger(n) || !Number.isInteger(d) || d < 1 || n < 0 || n > d) return '—'
  return Math.round((1000 * n) / d) / 10 + '%'
}

// Evaluate distinct source identifiers only when *every* participant declares them.
// Reusing a work role, or an example reference, cannot create a skill match.
export function declaredOverlap(target: Credential, alternatives: Credential[]) {
  if (!alternatives.length || [target, ...alternatives].some((c) => !c.nice.length)) return null
  return ['K', 'S', 'T'].map((prefix) => {
    const ids = target.nice.filter((id) => id.startsWith(prefix))
    const pool = new Set(alternatives.flatMap((c) => c.nice))
    const hits = ids.filter((id) => pool.has(id)).length
    return { prefix, hits, total: ids.length, value: percent(hits, ids.length) }
  })
}
