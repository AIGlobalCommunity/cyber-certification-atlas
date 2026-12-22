import { useLayoutEffect, useRef, type ReactNode } from 'react'
import { Bookmark, ExternalLink, X, ArrowLeftRight, ArrowUpRight, CircleHelp } from 'lucide-react'
import { type Credential, signedDate, titleCase } from './catalog.ts'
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

export function Facts({ item }: { item: Credential }) {
  const rows = [
    ['Provider', item.provider],
    ['Provider tier', titleCase(item.tier)],
    ['Proposed domain', item.domain],
    ['Syllabus objectives', item.objectives],
    ['Atlas difficulty', 'Unrated'],
    ['Exam edition', 'Not verified'],
    ['Source review', signedDate(item.reviewed)],
  ]
  return (
    <dl className="facts">
      {rows.map(([key, value]) => (
        <div key={key}>
          <dt>{key}</dt>
          <dd>{value}</dd>
        </div>
      ))}
    </dl>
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
      <Facts item={item} />
      <div className="flex gap-5 flex-wrap mt-5">
        <External url={item.profile}>Issuer profile</External>
        <External url={item.syllabus}>Exam syllabus</External>
      </div>
      <p className="note">
        This preview uses the issuer’s catalog snapshot. Live availability and exam details still need
        verification.
      </p>
      <h3>Alternative certifications</h3>
      <p>
        There is not enough verified evidence to recommend an alternative. You can compare the available
        profile details.
      </p>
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
          <span className="section-label">Certification preview</span>
          <button className="icon-btn" aria-label="Close preview" onClick={close}>
            <X size={21} />
          </button>
        </div>
        <Profile item={item} marks={marks} />
      </div>
    </dialog>
  )
}
