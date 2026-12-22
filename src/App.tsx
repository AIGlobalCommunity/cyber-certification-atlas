import { useEffect, useRef, useState } from 'react'
import { Bookmark, Menu, X, Map } from 'lucide-react'
import { find } from './catalog.ts'
import { link, nav, readRoute } from './routes.ts'
import Browse from './Browse.tsx'
import Pages from './Pages.tsx'
import { External } from './ui.tsx'

const key = 'cca:saved:v1'

function readSaved(): Set<string> {
  try {
    const ids: unknown = JSON.parse(localStorage.getItem(key) || '[]')
    if (Array.isArray(ids)) return new Set(ids.filter((id) => typeof id === 'string' && find(id)))
  } catch {
    /* Storage may be disabled or corrupt. */
  }
  return new Set()
}

export default function App() {
  const [hash, setHash] = useState(location.hash)
  const [saved, setSaved] = useState(readSaved)
  const [temporary, setTemporary] = useState(false)
  const [open, setOpen] = useState(false)
  const menu = useRef<HTMLButtonElement>(null)
  const main = useRef<HTMLElement>(null)
  const navRoot = useRef<HTMLElement>(null)
  const { page, slug, params } = readRoute(hash)
  const view = page + '/' + slug + (page === 'coverage' ? (params.get('target') ?? '') : '')
  const previous = useRef(view)
  function replace(value: string) {
    try {
      history.replaceState(null, '', value)
      setHash(value)
    } catch {
      location.replace(value)
    }
  }
  function toggle(slug: string) {
    const next = new Set(saved)
    if (next.has(slug)) next.delete(slug)
    else next.add(slug)
    setSaved(next)
    try {
      localStorage.setItem(key, JSON.stringify([...next]))
      setTemporary(false)
    } catch {
      setTemporary(true)
    }
  }
  useEffect(() => {
    if (open) navRoot.current?.querySelector('a')?.focus()
    function dismiss(event: Event) {
      if (
        open &&
        event.target instanceof Node &&
        !navRoot.current?.contains(event.target) &&
        !menu.current?.contains(event.target)
      )
        setOpen(false)
    }
    function navigate() {
      setHash(location.hash)
      setOpen(false)
    }
    function onKey(e: KeyboardEvent) {
      if (open && e.key === 'Escape') {
        setOpen(false)
        menu.current?.focus()
      }
    }
    window.addEventListener('hashchange', navigate)
    window.addEventListener('keydown', onKey)
    window.addEventListener('pointerdown', dismiss)
    window.addEventListener('focusin', dismiss)
    return () => {
      window.removeEventListener('hashchange', navigate)
      window.removeEventListener('keydown', onKey)
      window.removeEventListener('pointerdown', dismiss)
      window.removeEventListener('focusin', dismiss)
    }
  }, [open])
  useEffect(() => {
    const heading = main.current?.querySelector('h1')?.textContent
    document.title = (heading || 'Roadmap') + ' | Cyber Certification Atlas'
    if (previous.current !== view) {
      previous.current = view
      main.current?.focus({ preventScroll: true })
      window.scrollTo(0, 0)
    }
  }, [view])
  const marks = { saved, toggle }
  return (
    <>
      <a
        className="skip"
        href="#main"
        onClick={(e) => {
          e.preventDefault()
          main.current?.focus()
        }}
      >
        Skip to content
      </a>
      <header className="header">
        <div className="wrap header-inner">
          <a className="brand" href="#/roadmap" onClick={() => setOpen(false)}>
            <span className="logo">
              <Map size={24} strokeWidth={2.1} />
            </span>
            <span>
              Cyber Certification <strong>Atlas</strong>
            </span>
          </a>
          <nav ref={navRoot} id="primary" className={'nav' + (open ? ' opened' : '')} aria-label="Main">
            {nav.map(([key, label]) => (
              <a
                key={key}
                href={link(key)}
                onClick={() => setOpen(false)}
                aria-current={page === key ? 'page' : undefined}
              >
                {label}
              </a>
            ))}
          </nav>
          <a
            href="#/saved"
            className="saved-link"
            onClick={() => setOpen(false)}
            aria-current={page === 'saved' ? 'page' : undefined}
            aria-label={'Saved certifications, ' + saved.size}
          >
            <Bookmark size={18} />
            <span>Saved</span>
            {saved.size > 0 && <b aria-hidden="true">{saved.size}</b>}
          </a>
          <button
            ref={menu}
            className="icon-btn menu"
            aria-label="Menu"
            aria-expanded={open}
            aria-controls="primary"
            onClick={() => setOpen(!open)}
          >
            {open ? <X size={22} /> : <Menu size={22} />}
          </button>
        </div>
      </header>
      <main id="main" ref={main} tabIndex={-1}>
        {temporary && (
          <p className="wrap note" role="status">
            Browser storage is unavailable. Bookmarks will only last for this session.
          </p>
        )}
        {['roadmap', 'explore', 'saved'].includes(page) ? (
          <Browse key={page} page={page} params={params} replace={replace} marks={marks} />
        ) : (
          <Pages replace={replace} page={page} slug={slug} params={params} marks={marks} />
        )}
      </main>
      <footer>
        <div className="wrap">
          <p>Developed by CyberLAB Academy. Alignment does not imply official equivalence or endorsement.</p>
          <nav aria-label="Footer">
            <a href="#/providers">Providers</a>
            <a href="#/changes">Change log</a>
            <External url="https://github.com/AIGlobalCommunity/cyber-certification-atlas/issues">
              Corrections
            </External>
            <a href="#/about">About</a>
          </nav>
        </div>
      </footer>
    </>
  )
}
