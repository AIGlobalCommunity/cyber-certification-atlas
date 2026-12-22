import { Syllabus } from './Evidence.tsx'
import { percent } from './metrics.ts'
import { PairPreview } from './PairView.tsx'
import { useLayoutEffect, useRef, type ReactNode } from 'react'
import { Bookmark, ExternalLink, X, ArrowLeftRight, ArrowUpRight, CircleHelp } from 'lucide-react'
import { type Credential, signedDate, titleCase, records, priceText, topicNames, fx } from './catalog.ts'
import { related } from './alignment.ts'
import { link } from './routes.ts'

export type Bookmarks = { saved: Set<string>; toggle: (slug: string) => void }

export function External({ url, children }: { url: string; children: ReactNode }) {
  return (
    <a className="external" href={url} target="_blank" rel="noopener noreferrer">
      {children}
      <ExternalLink size={15} />
      <span className="sr-only"> (opens a new tab)</span>
    </a>
  )
}

export function Save({ item, marks }: { item: Credential; marks: Bookmarks }) {
  const active = marks.saved.has(item.slug)
  return (
    <button
      type="button"
      className="save"
      aria-pressed={active}
      aria-label={'Save ' + item.label}
      title={active ? 'Remove from saved' : 'Save certification'}
      onClick={() => marks.toggle(item.slug)}
    >
      <Bookmark fill={active ? 'currentColor' : 'none'} size={17} />
    </button>
  )
}

export function TierMark({ tier }: { tier: string }) {
  return (
    <span aria-hidden="true" className={'bars ' + tier}>
      <i />
      <i />
      <i />
    </span>
  )
}

const maintenance: Record<string, string> = {
  ISC2: 'https://www.isc2.org/policies-procedures/amfs-overview',
  IAPP: 'https://store.iapp.org/certification-maintenance-fee/',
}

export function Facts({ item }: { item: Credential }) {
  const rows = [
    ['Provider', item.provider],
    ...(item.tier ? [['Provider tier', titleCase(item.tier)]] : []),
    ['Domain', item.domain],
    ['Exam / version', item.exam ?? 'Not verified'],
    ...(item.objectives ? [['Syllabus objectives', item.objectives]] : []),
    ['Source review', signedDate(item.reviewed)],
  ]
  return (
    <>
      <div className="fee-box">
        <div className="fee-title">
          <strong>{priceText(item)} USD</strong>
          {item.currency !== 'USD' && (
            <span>
              {item.amount.toLocaleString('en-US')} {item.currency}
            </span>
          )}
        </div>
        <p>{item.priceNote}</p>
        <div className="source-row">
          <External url={item.priceUrl}>Price source</External>
          {maintenance[item.provider] && <External url={maintenance[item.provider]!}>Maintenance</External>}
          {item.currency !== 'USD' && <External url={fx.source}>NBP rate · {signedDate(fx.date)}</External>}
        </div>
      </div>
      <dl className="facts">
        {rows.map(([key, value]) => (
          <div key={key}>
            <dt>{key}</dt>
            <dd>{value}</dd>
          </div>
        ))}
      </dl>
      <div className="source-row mt-4">
        <External url={item.profile}>Issuer profile</External>
      </div>
      <Syllabus key={item.slug} item={item} />
    </>
  )
}

export function Skills({ ids, browse = false }: { ids: string[]; browse?: boolean }) {
  return (
    <ul className="skills">
      {ids.map((id) => (
        <li key={id}>
          {browse ? (
            <a href={link('explore', { skill: id })}>
              {topicNames[id]}
              <ArrowUpRight size={14} />
            </a>
          ) : (
            topicNames[id]
          )}
        </li>
      ))}
    </ul>
  )
}

function Alternatives({ item, full }: { item: Credential; full: boolean }) {
  const matches = related(item, records)
  const shown = full ? matches : matches.slice(0, 3)
  return (
    <>
      <h3>Related certifications</h3>
      <p className="note">
        {matches.length
          ? 'Compare shared topics. Exam depth and formal equivalence have not been verified.'
          : 'No related profile meets the topic filter. You can compare any two credentials manually.'}
      </p>
      <ul className="related">
        {shown.map(({ candidate: c, overlap }) => (
          <li key={c.slug}>
            <a href={link('compare', { target: item.slug, candidate: c.slug })}>
              <div>
                <strong>{c.label}</strong>
                <span>{priceText(c)}</span>
              </div>
              <div>
                <span>
                  {c.provider} · <b>{percent(overlap.length, item.topics.length)}</b> · {overlap.length} of{' '}
                  {item.topics.length} topics
                </span>
                <ArrowLeftRight size={16} />
              </div>
              <span>{overlap.map((id) => topicNames[id]).join(' · ')}</span>
            </a>
          </li>
        ))}
      </ul>
      {!full && matches.length > shown.length && (
        <a className="external mt-4" href={link('certification/' + item.slug)}>
          View all {matches.length} options <ArrowUpRight size={16} />
        </a>
      )}
    </>
  )
}

export function Profile({
  item,
  marks,
  full = false,
}: {
  item: Credential
  marks: Bookmarks
  full?: boolean
}) {
  const Heading = full ? 'h1' : 'h2'
  return (
    <div className="profile">
      <div className="flex items-start gap-3 justify-between">
        <Heading id="profile-name">{item.name}</Heading>
        <Save item={item} marks={marks} />
      </div>
      <PairPreview key={item.slug} target={item} />
      <a className="external mb-3" href={link('coverage', { target: item.slug })}>
        All comparisons for {item.label} <ArrowUpRight size={16} />
      </a>
      <Facts item={item} />
      <div className="actions flex flex-wrap gap-3">
        <a className="primary" href={link('compare', { target: item.slug })}>
          <ArrowLeftRight size={17} />
          Compare
        </a>
        {!full && (
          <a className="secondary" href={link('certification/' + item.slug)}>
            Full profile
            <ArrowUpRight size={17} />
          </a>
        )}
      </div>
      <Alternatives item={item} full={full} />
      <h3>Selected syllabus topics</h3>
      <p className="note">Select a skill to find credentials that also cover it.</p>
      <Skills ids={item.topics} browse />
      {full && (
        <a className="external mt-6" href="#/methodology">
          <CircleHelp size={16} />
          How we assess alignment
        </a>
      )}
    </div>
  )
}

export function Drawer({ item, marks, close }: { item: Credential; marks: Bookmarks; close: () => void }) {
  const ref = useRef<HTMLDialogElement>(null)
  useLayoutEffect(() => {
    const el = ref.current!
    const opener = document.activeElement
    el.showModal()
    const previous = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      el.close()
      document.body.style.overflow = previous
      if (opener instanceof HTMLElement && opener.isConnected) opener.focus({ preventScroll: true })
    }
  }, [])
  return (
    <dialog
      ref={ref}
      className="drawer"
      aria-labelledby="profile-name"
      onCancel={close}
      onClick={(e) => {
        if (e.target === e.currentTarget) close()
      }}
    >
      <div className="sheet">
        <div className="flex items-center justify-between mb-6">
          <span className="section-label">Certification details</span>
          <button className="icon-btn" aria-label="Close preview" onClick={close}>
            <X size={21} />
          </button>
        </div>
        <Profile item={item} marks={marks} />
      </div>
    </dialog>
  )
}
