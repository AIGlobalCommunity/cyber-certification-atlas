import { Trace } from './Evidence.tsx'
import { percent } from './metrics.ts'
import { useMemo, useState } from 'react'
import { ArrowRight, Check, ChevronLeft, ChevronRight, Minus, Plus } from 'lucide-react'
import { type Credential, priceText, records, topicNames } from './catalog.ts'
import { suggestedPairs, type Pair } from './pairs.ts'
import { link } from './routes.ts'

function TopicBar({ pair }: { pair: Pair }) {
  return (
    <div className="topic-bar" aria-hidden="true">
      {Array.from({ length: pair.covered + pair.missing.length }, (_, i) => (
        <span key={i} className={i < pair.covered ? 'filled' : ''} />
      ))}
    </div>
  )
}

export function PairPreview({ target }: { target: Credential }) {
  const pairs = useMemo(() => suggestedPairs(target, records), [target])
  const [order, setOrder] = useState('fit')
  const contained = useMemo(() => pairs.filter((p) => !p.extra.length), [pairs])
  const [index, setIndex] = useState(0)
  const choices = useMemo(() => {
    if (order === 'inside') return contained
    const best = pairs.filter((p) => p.covered === pairs[0]?.covered)
    return order === 'cost' ? best.sort((a, b) => a.totalUsd - b.totalUsd) : best
  }, [pairs, contained, order])
  const pair = choices[index]
  if (!pair)
    return (
      <section className="pair-preview">
        <strong>Two-certificate comparison</strong>
        <p>No suggested pair adds distinct topics from both programs under the current matching rules.</p>
        <a className="pair-open" href={link('compare', { target: target.slug, mode: 'pair' })}>
          Choose two certificates <ArrowRight size={16} />
        </a>
      </section>
    )
  const { first, second, covered, missing } = pair
  return (
    <section className="pair-preview" aria-label="Two-certificate comparison">
      <div className="pair-tools">
        <strong>Two-certificate match</strong>
        {(pairs[1]?.covered === pairs[0]?.covered || contained.length > 0) && (
          <select
            value={order}
            onChange={(e) => {
              setOrder(e.target.value)
              setIndex(0)
            }}
            aria-label="Order top pairs"
          >
            <option value="fit">Closest fit</option>
            <option value="cost">Lowest cost</option>
            {!!contained.length && <option value="inside">Within target</option>}
          </select>
        )}
      </div>
      <div aria-live="polite" aria-atomic="true">
        <div className="match-line">
          <b>
            {percent(covered, target.topics.length)} · {covered} of {target.topics.length} topics
          </b>
          <span>
            {missing.length
              ? !pair.extra.length
                ? 'Within target'
                : 'Partial coverage'
              : !pair.extra.length
                ? 'Same topic set'
                : 'All target topics'}
          </span>
        </div>
        <TopicBar pair={pair} />
        <div className="pair-names">
          {[first, second].map((c, i) => (
            <div key={c.slug} className="pair-name">
              {i === 1 && (
                <span className="plus-badge">
                  <Plus size={14} aria-label="plus" />
                </span>
              )}
              <div>
                <small>{c.provider}</small>
                <strong>{c.label}</strong>
                <small>
                  {percent(
                    pair.both.length + (i === 0 ? pair.firstOnly : pair.secondOnly).length,
                    target.topics.length,
                  )}{' '}
                  individually
                </small>
              </div>
              <span>{priceText(c)}</span>
            </div>
          ))}
        </div>
        <div className="pair-totals">
          <span>
            Target <b>{priceText(target)}</b>
          </span>
          <span>
            Pair <b>{pair.totalText} USD</b>
          </span>
        </div>
        {!!missing.length && (
          <p className="unconfirmed">
            <b>Unconfirmed in the pair</b> · {missing.map((x) => topicNames[x]).join(' · ')}
          </p>
        )}
      </div>
      <div className="pair-controls">
        <a
          className="pair-open"
          href={link('compare', {
            target: target.slug,
            candidate: first.slug,
            second: second.slug,
            mode: 'pair',
          })}
        >
          View breakdown <ArrowRight size={16} />
        </a>
        {choices.length > 1 && (
          <div className="pair-paging">
            <button
              aria-label="Previous pair"
              onClick={() => setIndex((index + choices.length - 1) % choices.length)}
            >
              <ChevronLeft size={17} />
            </button>
            <span>
              {index + 1} / {choices.length}
            </span>
            <button aria-label="Next pair" onClick={() => setIndex((index + 1) % choices.length)}>
              <ChevronRight size={17} />
            </button>
          </div>
        )}
      </div>
      <p>Shared topics count once. Matching topics do not establish exam equivalence.</p>
    </section>
  )
}

function Marker({ present }: { present: boolean }) {
  return present ? (
    <span className="present">
      <Check aria-hidden="true" size={17} />
      <span className="sr-only">Listed</span>
    </span>
  ) : (
    <span className="absent">
      <Minus aria-hidden="true" size={15} />
      <span className="sr-only">Unconfirmed</span>
    </span>
  )
}

export function PairBreakdown({ target, pair }: { target: Credential; pair: Pair }) {
  const { first, second, firstOnly, secondOnly, missing, both, extra, covered } = pair
  const exact = !missing.length && !extra.length
  const summary = exact
    ? target.label + ' and the pair list the same topics.'
    : !missing.length
      ? 'The pair covers every listed target topic.'
      : !extra.length
        ? 'The target covers every topic listed for the pair.'
        : covered
          ? 'The two sides share some topics.'
          : 'The two sides have no listed topics in common.'
  return (
    <section className="info-box pair-breakdown" aria-labelledby="breakdown-title">
      <div className="pair-summary">
        <div>
          <h2 id="breakdown-title">{summary}</h2>
          <p role="status">
            <b className="coverage-percent">{percent(covered, target.topics.length)}</b>{' '}
            <strong>
              {covered} of {target.topics.length}
            </strong>{' '}
            target topics found in {first.label} + {second.label}.
          </p>
        </div>
        <div className="pair-cost">
          <span>Combined price</span>
          <strong>{pair.totalText} USD</strong>
        </div>
      </div>
      <TopicBar pair={pair} />
      <p className="individual-results">
        <b>{first.label}</b> {percent(firstOnly.length + both.length, target.topics.length)} (
        {firstOnly.length + both.length}/{target.topics.length}) · <b>{second.label}</b>{' '}
        {percent(secondOnly.length + both.length, target.topics.length)} ({secondOnly.length + both.length}/
        {target.topics.length}). Shared topics count once.
      </p>
      <div className="pair-stats">
        <span>
          <b>{firstOnly.length}</b> {first.label} only
        </span>
        <span>
          <b>{secondOnly.length}</b> {second.label} only
        </span>
        <span>
          <b>{both.length}</b> Both
        </span>
        <span>
          <b>{missing.length}</b> Unconfirmed
        </span>
      </div>
      {(!firstOnly.length || !secondOnly.length) && (
        <p className="note">
          {!firstOnly.length && !secondOnly.length
            ? 'Neither certificate adds a unique target topic.'
            : [
                !firstOnly.length ? first.label : second.label,
                ' adds no unique target topics to this pair.',
              ].join('')}
        </p>
      )}
      <table className="topic-grid">
        <caption className="sr-only">Topics in the target and both alternatives</caption>
        <thead>
          <tr>
            <th scope="col">Syllabus topic</th>
            {[target, first, second].map((c, i) => (
              <th key={c.slug} scope="col">
                <small>{i === 0 ? 'Target' : 'Option ' + i}</small>
                <a href={link('certification/' + c.slug)}>{c.label}</a>
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {[...target.topics, ...extra].map((id) => (
            <tr key={id} className={missing.includes(id) ? 'gap-row' : extra.includes(id) ? 'extra-row' : ''}>
              <th scope="row">
                {topicNames[id]}
                {missing.includes(id) && <small>Unconfirmed in pair</small>}
                {extra.includes(id) && <small>Additional topic</small>}
              </th>
              {[target, first, second].map((c) => (
                <td key={c.slug}>
                  <Marker present={c.topics.includes(id)} />
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
      <p className="note">
        A check marks a listed topic. A dash means its coverage is unconfirmed. Topic overlap cannot establish
        exam depth or formal equivalence. Prices add the displayed fees and may exclude prerequisites, taxes
        and renewals.
      </p>
      <Trace key={target.slug + first.slug + second.slug} target={target} others={[first, second]} />
      <a href="#/methodology" className="external mt-3">
        How we compare pairs <ArrowRight size={16} />
      </a>
    </section>
  )
}
