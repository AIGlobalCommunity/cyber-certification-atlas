import { useEffect, useRef, useState } from 'react'
import {
  ShieldCheck,
  CodeXml,
  BrainCircuit,
  Network,
  Radar,
  ScanSearch,
  Scale,
  BookOpen,
  Search,
  X,
  LayoutGrid,
  List,
  ChevronDown,
  Layers,
  SlidersHorizontal,
  ArrowRight,
  type LucideIcon,
} from 'lucide-react'
import { areas, domains, filterCatalog, records, tiers, titleCase, type Credential } from './catalog.ts'
import { link, updatedLink } from './routes.ts'
import { Drawer, Save, TierMark, type Bookmarks } from './ui.tsx'
import Terrain from './Terrain.tsx'

const rowIcons: Record<string, LucideIcon> = {
  'Security engineering': ShieldCheck,
  'Application security': CodeXml,
  'AI security': BrainCircuit,
  'Networks & cloud': Network,
  'Security operations': Radar,
  'Threats & response': ScanSearch,
  'Risk & audit': Scale,
  'General security': BookOpen,
}

type ItemProps = { item: Credential; marks: Bookmarks; open: (item: Credential) => void }

function Tile({ item, marks, open }: ItemProps) {
  return (
    <div className={'tile ' + item.tier}>
      <button className="tile-name" onClick={() => open(item)}>
        <span className="issuer">
          CyberLAB Certified<span className="mobile-tier">· {titleCase(item.tier)}</span>
        </span>
        <span className="name">{item.label}</span>
      </button>
      <Save item={item} marks={marks} />
    </div>
  )
}

type ResultsProps = { list: Credential[]; marks: Bookmarks; open: ItemProps['open'] }

function Matrix({ list, marks, open }: ResultsProps) {
  return (
    <div className="matrix-wrap">
      <table className="matrix">
        <caption className="sr-only">
          Certifications grouped by security area and CyberLAB provider tier
        </caption>
        <thead>
          <tr>
            <th scope="col">Security area</th>
            {tiers.map((t) => (
              <th key={t} scope="col">
                <div className="flex items-center gap-2.5">
                  <TierMark tier={t} />
                  {titleCase(t)}
                  <span className="count">{list.filter((c) => c.tier === t).length}</span>
                </div>
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {areas.map((area) => {
            const matches = list.filter((c) => area.domains.includes(c.domainId))
            if (!matches.length) return null
            const Icon = rowIcons[area.title] ?? ShieldCheck
            return (
              <tr key={area.title}>
                <th scope="row">
                  <div className="area-title">
                    <span className="area-icon">
                      <Icon size={22} strokeWidth={1.75} />
                    </span>
                    <span>{area.title}</span>
                  </div>
                </th>
                {tiers.map((t) => {
                  const subset = matches.filter((c) => c.tier === t)
                  return (
                    <td key={t}>
                      {subset.length ? (
                        <div className="cell">
                          {subset.map((item) => (
                            <Tile key={item.slug} item={item} marks={marks} open={open} />
                          ))}
                        </div>
                      ) : (
                        <span className="empty-cell">
                          <span aria-hidden="true">—</span>
                          <span className="sr-only">No matching certifications</span>
                        </span>
                      )}
                    </td>
                  )
                })}
              </tr>
            )
          })}
        </tbody>
      </table>
    </div>
  )
}

function ListView({ list, marks, open }: ResultsProps) {
  return (
    <ul className="list-view">
      {[...list]
        .sort((a, b) => a.label.localeCompare(b.label, 'en'))
        .map((item) => (
          <li key={item.slug}>
            <button onClick={() => open(item)}>
              <span className="flex flex-col gap-1">
                <span className="issuer">CyberLAB Certified</span>
                {item.label}
              </span>
              <span className="list-domain">{item.domain}</span>
              <span className="flex items-center gap-2">
                <TierMark tier={item.tier} />
                {titleCase(item.tier)}
              </span>
            </button>
            <Save item={item} marks={marks} />
          </li>
        ))}
    </ul>
  )
}

function SelectFilter({
  icon: Icon,
  label,
  value,
  options,
  onChange,
}: {
  icon: LucideIcon
  label: string
  value: string
  options: { id: string; label: string }[]
  onChange: (v: string) => void
}) {
  return (
    <label className={'filter' + (value ? ' filtered' : '')}>
      <Icon size={17} />
      <span>{options.find((o) => o.id === value)?.label ?? label}</span>
      <ChevronDown size={16} />
      <select aria-label={label} value={value} onChange={(e) => onChange(e.target.value)}>
        <option value="">{label}</option>
        {options.map((o) => (
          <option key={o.id} value={o.id}>
            {o.label}
          </option>
        ))}
      </select>
    </label>
  )
}

export default function Browse({
  page,
  params,
  marks,
  replace,
}: {
  page: string
  params: URLSearchParams
  marks: Bookmarks
  replace: (value: string) => void
}) {
  const [detail, setDetail] = useState<Credential>()
  const search = useRef<HTMLInputElement>(null)
  const saved = page === 'saved'
  const source = saved ? records.filter((c) => marks.saved.has(c.slug)) : records
  const domain = domains.find((d) => d.id === params.get('domain'))?.id ?? ''
  const tier = tiers.find((t) => t === params.get('tier')) ?? ''
  const query = params.get('q') ?? ''
  const filtered = Boolean(query || domain || tier)
  const list = filterCatalog(source, query, domain, tier)
  const compact = params.get('view') === 'list' || (!params.has('view') && page !== 'roadmap')
  const change = (patch: Record<string, string>) => replace(updatedLink(page, params, patch))
  const clear = () => change({ q: '', domain: '', tier: '' })
  const title = saved
    ? 'Saved certifications'
    : page === 'explore'
      ? 'Explore certifications'
      : 'Certification roadmap'
  useEffect(() => {
    function shortcut(e: KeyboardEvent) {
      if (
        e.key === '/' &&
        !detail &&
        !e.ctrlKey &&
        !e.metaKey &&
        !e.altKey &&
        !(e.target instanceof HTMLInputElement || e.target instanceof HTMLSelectElement)
      ) {
        e.preventDefault()
        search.current?.focus()
      }
    }
    window.addEventListener('keydown', shortcut)
    return () => window.removeEventListener('keydown', shortcut)
  }, [detail])
  return (
    <>
      <div className="hero">
        <Terrain />
        <div className="wrap">
          <h1>{title}</h1>
          <p>
            {saved ? (
              'Your bookmarks on this device.'
            ) : (
              <>
                Preview {records.length} CyberLAB certifications across {domains.length} security domains.
              </>
            )}
          </p>
        </div>
      </div>
      <div className="wrap catalog">
        <div className="toolbar">
          <div className="searchbox">
            <Search size={19} />
            <input
              ref={search}
              type="text"
              aria-label="Search certifications"
              placeholder="Search certifications..."
              value={query}
              onChange={(e) => change({ q: e.target.value })}
              aria-keyshortcuts="/"
            />
            {query ? (
              <button
                className="clear"
                aria-label="Clear search"
                onClick={() => {
                  change({ q: '' })
                  search.current?.focus()
                }}
              >
                <X size={17} />
              </button>
            ) : (
              <kbd>/</kbd>
            )}
          </div>
          <SelectFilter
            icon={Layers}
            label="All domains"
            value={domain}
            options={domains}
            onChange={(domain) => change({ domain })}
          />
          <SelectFilter
            icon={SlidersHorizontal}
            label="All tiers"
            value={tier}
            options={tiers.map((t) => ({ id: t, label: titleCase(t) }))}
            onChange={(tier) => change({ tier })}
          />
          <div className="views" role="group" aria-label="View">
            <button aria-pressed={!compact} aria-label="Map" onClick={() => change({ view: 'map' })}>
              <LayoutGrid size={17} />
              Map
            </button>
            <button aria-pressed={compact} aria-label="List" onClick={() => change({ view: 'list' })}>
              <List size={18} />
              List
            </button>
          </div>
        </div>
        <div className="results-meta">
          <span role="status">
            {list.length} {list.length === 1 ? 'certification' : 'certifications'}
            {filtered ? ' found' : ''}
          </span>
          {filtered && list.length > 0 && (
            <button className="text-button" onClick={clear}>
              Reset filters
            </button>
          )}
          <span className="ml-auto">{compact ? 'Sorted by name' : 'Grouped by provider tier'}</span>
        </div>
        {list.length ? (
          compact ? (
            <ListView list={list} marks={marks} open={setDetail} />
          ) : (
            <Matrix list={list} marks={marks} open={setDetail} />
          )
        ) : (
          <div className="empty-state">
            <Search size={28} />
            <h2>
              {saved && !source.length
                ? 'No saved certifications yet'
                : 'No certifications match your filters'}
            </h2>
            {saved && !source.length ? (
              <a className="primary" href={link('roadmap')}>
                Browse certifications
                <ArrowRight size={17} />
              </a>
            ) : (
              <button className="secondary" onClick={clear}>
                Reset filters
              </button>
            )}
          </div>
        )}
        <p className="catalog-note">
          Catalog preview · Security areas are provisional. Tiers follow CyberLAB’s classification.{' '}
          <a href="#/methodology">Read the methodology</a>
        </p>
      </div>
      {detail && <Drawer item={detail} marks={marks} close={() => setDetail(undefined)} />}
    </>
  )
}
