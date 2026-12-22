import { useMemo } from 'react'
import { ArrowRight, ChevronLeft, ChevronRight } from 'lucide-react'
import results from '../data/syllabi/results.json' with { type: 'json' }
import { type Credential, find, providers, records, topicNames } from './catalog.ts'
import { sourceKind, hasUnmapped } from './Evidence.tsx'
import { rankings } from './rankings.ts'
import { percent } from './metrics.ts'
import { link, updatedLink } from './routes.ts'

const n = (x: number) => x.toLocaleString('en-US')
const requirements = records.filter((c) => c.evidence.kind === 'objectives').length
const improved = results.filter((r) => r.combined > r.hits).length
const name = (c: Credential) => [c.label, c.name, c.provider, c.exam].join(' ').toLowerCase()
const index = new Map(records.map((c) => [c.slug, name(c)]))
const limited = (...items: Credential[]) => items.some((c) => c.evidence.kind === 'outline')
const pageSize = 40
type Props = { params: URLSearchParams; replace: (url: string) => void }

function Score({ hits, total }: { hits: number; total: number }) {
  return (
    <span className="rate">
      <b>{percent(hits, total)}</b>
      <span>
        {hits} / {total}
      </span>
      <span className="rate-bar" aria-hidden="true">
        <i style={{ width: percent(hits, total) }} />
      </span>
    </span>
  )
}

function Match({
  target,
  hits,
  first,
  second,
  ties,
}: {
  target: Credential
  hits: number
  first: Credential
  second?: Credential
  ties?: number
}) {
  const options = second ? [first, second] : [first]
  return (
    <a
      className="result-link"
      href={link('compare', {
        target: target.slug,
        candidate: first.slug,
        second: second?.slug ?? '',
        mode: second ? 'pair' : '',
      })}
    >
      <Score hits={hits} total={target.topics.length} />
      <span className="result-label">
        {options.map((c, i) => (
          <span key={c.slug}>
            {i === 1 ? ' + ' : ''}
            {c.label}
          </span>
        ))}{' '}
        <ArrowRight size={14} aria-hidden="true" />
      </span>
      <small>{options.map((c) => c.provider).join(' + ')}</small>
      {limited(...options) && <small className="warning">Includes outline / course</small>}
      {ties && ties > 1 ? <small>{n(ties)} tied at this score</small> : null}
    </a>
  )
}

function Context() {
  return (
    <p className="coverage-caution">
      <b>What does 100% mean?</b> Every mapped target topic appears in the alternative material. Tools, exam
      depth and practical tests may differ. No score proves equivalence.{' '}
      <a href="#/methodology">How we calculate coverage</a>
    </p>
  )
}

function Summary({ params, replace }: Props) {
  const query = params.get('q') ?? ''
  const provider = params.get('provider') ?? ''
  const scope = params.get('scope') ?? ''
  const words = query.toLowerCase().trim().split(/\s+/)
  const set = (change: Record<string, string>) => replace(updatedLink('coverage', params, change))
  const rows = results.filter((r) => {
    const c = find(r.slug)!
    return (
      words.every((w) => index.get(r.slug)!.includes(w)) &&
      (!provider || c.provider === provider) &&
      (!scope ||
        (scope === 'improved'
          ? r.combined > r.hits
          : scope === 'incomplete'
            ? r.combined < r.count
            : c.evidence.kind === scope))
    )
  })
  return (
    <>
      <div className="coverage-title">
        <div>
          <span className="section-label">Syllabus review · 22 Dec 2026</span>
          <h1>Syllabus coverage</h1>
        </div>
        <a href="#/frameworks" className="secondary">
          NICE &amp; ECSF <ArrowRight size={16} />
        </a>
      </div>
      <p>
        Explore {records.length} certifications across {Object.keys(topicNames).length} topics. The best pair
        covers more topics than the best single option for <b>{improved} targets</b>. Select a percentage to
        see the evidence.
      </p>
      <Context />
      <form onSubmit={(e) => e.preventDefault()} className="coverage-filters">
        <label>
          Target certification
          <input
            type="search"
            value={query}
            placeholder="Search by name, code or provider"
            onChange={(e) => set({ q: e.target.value })}
          />
        </label>
        <label>
          Provider
          <select value={provider} onChange={(e) => set({ provider: e.target.value })}>
            <option value="">All providers</option>
            {providers.map((p) => (
              <option key={p.id}>{p.id}</option>
            ))}
          </select>
        </label>
        <label>
          Show
          <select value={scope} onChange={(e) => set({ scope: e.target.value })}>
            <option value="">All results</option>
            <option value="improved">Pair improves coverage</option>
            <option value="incomplete">Pair leaves gaps</option>
            <option value="objectives">Exam requirements ({requirements})</option>
            <option value="outline">Outline / course ({records.length - requirements})</option>
          </select>
        </label>
        <button className="secondary" type="button" onClick={() => replace('#/coverage')}>
          Reset
        </button>
      </form>
      <div className="result-count">
        <span role="status">
          {rows.length} of {records.length} targets
        </span>
        <span>Each column shows one top result. Tie counts include the result shown.</span>
      </div>
      <div className="result-head">
        <span>Target &amp; source</span>
        <span>Best single</span>
        <span>Best pair</span>
        <span>Pair gain</span>
      </div>
      <ol className="coverage-results">
        {rows.map((r) => {
          const target = find(r.slug)!
          const gain = r.combined - r.hits
          return (
            <li key={r.slug} data-target={r.slug}>
              <div className="target-name">
                <small>{target.provider}</small>
                <h2>
                  <a href={link('certification/' + target.slug)}>{target.label}</a>
                </h2>
                <small className={limited(target) ? 'warning' : ''}>
                  {sourceKind(target)} · {r.count} topics
                </small>
                {hasUnmapped(target) && <small className="warning">Some material excluded</small>}
                <a className="external" href={link('coverage', { target: r.slug })}>
                  All comparisons <ArrowRight size={14} />
                </a>
              </div>
              <div>
                <span className="mobile-label">Best single</span>
                <Match target={target} first={find(r.single)!} hits={r.hits} ties={r.singleTies} />
              </div>
              <div>
                <span className="mobile-label">Best pair</span>
                <Match
                  target={target}
                  first={find(r.first)!}
                  second={find(r.second)!}
                  hits={r.combined}
                  ties={r.pairTies}
                />
              </div>
              <div className="gain">
                <span className="mobile-label">Pair gain</span>
                <b>{gain ? '+' + gain : 'No gain'}</b>
                <small>{gain ? 'more topic' + (gain === 1 ? '' : 's') : 'vs best single'}</small>
                {!r.adds && <small>One option suffices for this score.</small>}
              </div>
            </li>
          )
        })}
      </ol>
      {!rows.length && <p>No targets found. Try a shorter name or reset the filters.</p>}
    </>
  )
}

function Detail({ target, params, replace }: Props & { target: Credential }) {
  const { singles, pairs } = useMemo(() => rankings(target), [target])
  const pair = params.get('mode') === 'pair'
  const adds = params.get('adds') === '1'
  const outside = params.get('outside') === '1'
  const query = params.get('q') ?? ''
  const set = (change: Record<string, string>) =>
    replace(updatedLink('coverage', params, { p: '', ...change }))
  const words = query.trim().toLowerCase().split(/\s+/)
  const rows = (pair ? pairs : singles).filter((r) => {
    if (pair && adds && !r.adds) return false
    if (outside && (r.candidate.provider === target.provider || r.second?.provider === target.provider))
      return false
    const text = index.get(r.candidate.slug)! + ' ' + (r.second ? index.get(r.second.slug) : '')
    return words.every((w) => text.includes(w))
  })
  const pages = Math.max(1, Math.ceil(rows.length / pageSize))
  const current = Math.max(1, Math.min(pages, Math.floor(Number(params.get('p')) || 1)))
  const start = (current - 1) * pageSize
  return (
    <>
      <span className="section-label">
        {target.provider} · {sourceKind(target)}
      </span>
      <h1>{target.label}</h1>
      <p>
        Ranked by coverage of {target.topics.length} mapped target topics.{' '}
        <a className="external" href={link('certification/' + target.slug)}>
          Review the target syllabus <ArrowRight size={14} />
        </a>
      </p>
      <Context />
      <div className="compare-mode" role="group" aria-label="Alternative count">
        <button aria-pressed={!pair} onClick={() => set({ mode: '' })}>
          Singles ({n(singles.length)})
        </button>
        <button aria-pressed={pair} onClick={() => set({ mode: 'pair' })}>
          Pairs ({n(pairs.length)})
        </button>
      </div>
      <div className="coverage-filters detail-filters">
        <label>
          Search alternatives
          <input
            value={query}
            type="search"
            placeholder="Name, code or provider"
            onChange={(e) => set({ q: e.target.value })}
          />
        </label>
        <label className="check">
          <input
            type="checkbox"
            checked={outside}
            onChange={(e) => set({ outside: e.target.checked ? '1' : '' })}
          />
          Exclude the target provider
        </label>
        {pair && (
          <label className="check">
            <input
              type="checkbox"
              checked={adds}
              onChange={(e) => set({ adds: e.target.checked ? '1' : '' })}
            />
            Both add unique topics
          </label>
        )}
        <button className="secondary" onClick={() => set({ q: '', adds: '', outside: '' })}>
          Reset
        </button>
      </div>
      <div className="result-count">
        <span role="status">
          {rows.length
            ? n(start + 1) + '–' + n(Math.min(rows.length, start + pageSize)) + ' of ' + n(rows.length)
            : 'No matches'}
        </span>
        {pages > 1 && (
          <div className="pager">
            <button
              className="secondary"
              aria-label="Previous results"
              disabled={current === 1}
              onClick={() => set({ p: String(current - 1) })}
            >
              <ChevronLeft size={16} />
            </button>
            <label>
              Page{' '}
              <select value={current} onChange={(e) => set({ p: e.target.value })}>
                {Array.from({ length: pages }, (_, i) => (
                  <option key={i}>{i + 1}</option>
                ))}
              </select>{' '}
              of {pages}
            </label>
            <button
              className="secondary"
              aria-label="Next results"
              disabled={current === pages}
              onClick={() => set({ p: String(current + 1) })}
            >
              <ChevronRight size={16} />
            </button>
          </div>
        )}
      </div>
      <ol className="ranking-list" start={start + 1}>
        {rows.slice(start, start + pageSize).map((r, i) => (
          <li key={r.candidate.slug + '/' + (r.second?.slug ?? '')}>
            <span className="ranking-no">{n(start + i + 1)}</span>
            <Match target={target} first={r.candidate} second={r.second} hits={r.covered} />
            <div>
              <small>
                {target.topics.length - r.covered} unconfirmed · {r.extra} additional
              </small>
              {pair && (
                <small>{r.adds ? 'Both add unique target topics' : 'No gain over the stronger option'}</small>
              )}
            </div>
          </li>
        ))}
      </ol>
      {!rows.length && <p>Try a shorter name or reset the filters.</p>}
    </>
  )
}

export function Coverage(props: Props) {
  const target = find(props.params.get('target') ?? '')
  return target ? <Detail target={target} {...props} /> : <Summary {...props} />
}
