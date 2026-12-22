export const nav = [
  ['roadmap', 'Roadmap'],
  ['explore', 'Explore'],
  ['coverage', 'Coverage'],
  ['compare', 'Compare'],
  ['career-paths', 'Career Paths'],
  ['frameworks', 'Frameworks'],
  ['methodology', 'Methodology'],
] as const

export function readRoute(hash: string) {
  const [route, raw] = hash.replace(/^#\/?/, '').split(/\?(.*)/s)
  const [page, slug = '', ...extra] = (route || 'roadmap').split('/')
  const valid = !extra.length && (!slug || page === 'certification')
  return { page: valid ? page || 'roadmap' : 'missing', slug, params: new URLSearchParams(raw) }
}

export function link(page: string, values: Record<string, string> = {}) {
  const params = new URLSearchParams()
  for (const [k, v] of Object.entries(values)) if (v) params.set(k, v)
  return '#/' + page + (params.size ? '?' + params.toString() : '')
}

export function updatedLink(page: string, params: URLSearchParams, changes: Record<string, string>) {
  return link(page, { ...Object.fromEntries(params), ...changes })
}
