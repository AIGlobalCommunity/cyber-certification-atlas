import { type Credential, records, byIssuer } from './catalog.ts'

// Index only the alternatives for one target at a time. Never use a role name
// or a price as a proxy for a syllabus item.
export function rankings(target: Credential, catalog = records, includePairs = true) {
  const criteria = new Set(target.topics)
  const options = catalog.filter((c) => c.slug !== target.slug).sort(byIssuer)
  const sets = options.map((c) => new Set(c.topics))
  const hits = options.map((c) => c.topics.filter((t) => criteria.has(t)))
  const singles = options.map((candidate, i) => ({
    candidate,
    covered: hits[i]!.length,
    extra: candidate.topics.length - hits[i]!.length,
    same: Number(candidate.domainId === target.domainId),
    second: undefined,
    adds: false,
  }))
  const pairs: {
    candidate: Credential
    second: Credential
    covered: number
    extra: number
    same: number
    adds: boolean
  }[] = []
  if (includePairs)
    for (let i = 0; i < options.length; i++)
      for (let j = i + 1; j < options.length; j++) {
        const a = singles[i]!,
          b = singles[j]!,
          set = sets[j]!
        let duplicate = 0,
          extraOverlap = 0
        for (const id of a.candidate.topics) {
          if (set.has(id)) {
            if (criteria.has(id)) duplicate++
            else extraOverlap++
          }
        }
        const covered = a.covered + b.covered - duplicate
        pairs.push({
          candidate: a.candidate,
          second: b.candidate,
          covered,
          extra: a.extra + b.extra - extraOverlap,
          same: a.same + b.same,
          adds: covered > Math.max(a.covered, b.covered),
        })
      }
  // Stable sort preserves alphabetical issuer/title order on remaining ties.
  const rank = (
    a: (typeof singles)[number] | (typeof pairs)[number],
    b: (typeof singles)[number] | (typeof pairs)[number],
  ) => b.covered - a.covered || Number(b.adds) - Number(a.adds) || a.extra - b.extra || b.same - a.same
  return { singles: singles.sort(rank), pairs: pairs.sort(rank) }
}

export function buildSummary() {
  return records.map((t) => {
    const { singles, pairs } = rankings(t)
    const a = singles[0]!,
      b = pairs[0]!
    return {
      slug: t.slug,
      single: a.candidate.slug,
      hits: a.covered,
      first: b.candidate.slug,
      second: b.second.slug,
      combined: b.covered,
      adds: b.adds,
      count: t.topics.length,
      singleTies: singles.filter((x) => x.covered === a.covered).length,
      pairTies: pairs.filter((x) => x.covered === b.covered).length,
    }
  })
}
