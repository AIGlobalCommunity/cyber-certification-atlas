import { byIssuer, dollars, type Credential } from './catalog.ts'

// Only selected topic sets are combined. Shared content carries no extra weight.
export function comparePair(target: Credential, first: Credential, second: Credential) {
  if (new Set([target.slug, first.slug, second.slug]).size !== 3) return null
  const firstOnly: string[] = [],
    secondOnly: string[] = [],
    both: string[] = [],
    missing: string[] = []
  for (const id of target.topics) {
    const a = first.topics.includes(id),
      b = second.topics.includes(id)
    if (a && b) both.push(id)
    else if (a) firstOnly.push(id)
    else if (b) secondOnly.push(id)
    else missing.push(id)
  }
  const extra = [...new Set([...first.topics, ...second.topics])].filter((id) => !target.topics.includes(id))
  const covered = target.topics.length - missing.length
  const totalUsd = (Math.round(first.usd * 100) + Math.round(second.usd * 100)) / 100
  const estimated = first.currency !== 'USD' || second.currency !== 'USD'
  return {
    first,
    second,
    firstOnly,
    secondOnly,
    both,
    missing,
    extra,
    covered,
    totalUsd,
    estimated,
    get totalText() {
      return (estimated ? '≈' : '') + dollars(totalUsd)
    },
    sameDomain: Number(first.domainId === target.domainId) + Number(second.domainId === target.domainId),
  }
}
export type Pair = NonNullable<ReturnType<typeof comparePair>>

export function suggestedPairs(target: Credential, catalog: Credential[]) {
  const options = catalog
    .filter((c) => {
      if (c.slug === target.slug) return false
      const count = c.topics.filter((id) => target.topics.includes(id)).length
      return count >= (c.domainId === target.domainId ? 1 : 2)
    })
    .sort(byIssuer)
  const pairs: Pair[] = []
  for (const [i, first] of options.entries()) {
    for (let j = i + 1; j < options.length; j++) {
      const pair = comparePair(target, first, options[j]!)
      if (pair && pair.firstOnly.length && pair.secondOnly.length) pairs.push(pair)
    }
  }
  // Prefer close subject matches. Price and brand do not increase coverage.
  return pairs.sort(
    (a, b) =>
      b.covered - a.covered ||
      Number(a.extra.length > 0) - Number(b.extra.length > 0) ||
      b.sameDomain - a.sameDomain ||
      a.extra.length - b.extra.length ||
      Math.min(b.firstOnly.length, b.secondOnly.length) - Math.min(a.firstOnly.length, a.secondOnly.length) ||
      byIssuer(a.first, b.first) ||
      byIssuer(a.second, b.second),
  )
}
