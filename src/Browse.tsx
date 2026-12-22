import { useEffect, useRef, useState } from 'react'
import {
  Building2,
  ArrowDownUp,
  DollarSign,
  LucideTag,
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
import {
  domains,
  filterCatalog,
  records,
  tiers,
  titleCase,
  type Credential,
  priceBands,
  priceText,
  providers,
  issuer,
  band,
  topicNames,
  byIssuer,
} from './catalog.ts'
import { link, updatedLink } from './routes.ts'
import { Drawer, Save, TierMark, External, type Bookmarks } from './ui.tsx'
import Terrain from './Terrain.tsx'

type ItemProps = { item: Credential; marks: Bookmarks; open: (item: Credential) => void }
type ResultsProps = { list: Credential[]; marks: Bookmarks; open: ItemProps['open'] }

function Tile({ item, marks, open, tierMode }: ItemProps & { tierMode: boolean }) {
  return (
    <div
      className={'tile ' + (tierMode ? item.tier : priceBands.find((b) => b.id === band(item.usd))!.color)}
    >
      <button className="tile-name" onClick={() => open(item)}>
        <span className="issuer">{item.provider}</span>
        <span className="name">{item.label}</span>
        {item.label !== item.name && <span className="sr-only">{item.name}</span>}
        <span className="tile-price">
          {priceText(item)} {item.tier && <span> · {titleCase(item.tier)}</span>}
        </span>
      </button>
      <Save item={item} marks={marks} />
    </div>
  )
}

function Matrix({ list, marks, open, tierMode }: ResultsProps & { tierMode: boolean }) {
  const columns = tierMode ? tiers.map((id) => ({ id, label: titleCase(id), color: id })) : priceBands
  const group = (item: Credential) => (tierMode ? item.tier : band(item.usd))
  const rows = domains
    .map((domain) => ({ ...domain, items: list.filter((c) => c.domainId === domain.id) }))
    .filter((d) => d.items.length)
  return (
    <div className="matrix-wrap">
      <table className="matrix">
        <caption className="sr-only">
          Certifications by domain and {tierMode ? 'CyberLAB tier' : 'price in USD'}
        </caption>
        <thead>
          <tr>
            <th scope="col">Security domain</th>
            {columns.map((t) => (
              <th key={t.id} scope="col">
                <div className="flex items-center gap-2.5">
                  {tierMode ? <TierMark tier={t.color} /> : <i className={'band-dot ' + t.color} />}
                  {t.label}
                  <span className="count">{list.filter((c) => group(c) === t.id).length}</span>
                </div>
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr key={row.id}>
              <th scope="row">
                <div className="area-title">
                  {row.label} <span className="count">{row.items.length}</span>
                </div>
              </th>
              {columns.map((t) => {
                const subset = row.items.filter((c) => group(c) === t.id)
                return (
                  <td key={t.id}>
                    {subset.length ? (
                      <div className="cell">
                        {subset.map((item) => (
                          <Tile tierMode={tierMode} key={item.slug} item={item} marks={marks} open={open} />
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
          ))}
        </tbody>
      </table>
    </div>
  )
}

function ListView({ list, marks, open }: ResultsProps) {
  return (
    <ul className="list-view">
      {list.map((item) => (
        <li key={item.slug}>
          <button onClick={() => open(item)}>
            <span className="flex flex-col gap-1">
              <span className="issuer">{item.provider}</span>
              {item.label}
              {!item.tier && item.label !== item.name && <span className="fullname">{item.name}</span>}
            </span>
            <span className="list-domain">
              {item.domain}
              {item.tier && ' · ' + titleCase(item.tier)}
            </span>
            <strong className="fee">{priceText(item)}</strong>
          </button>
          <div className="list-links">
            <External url={item.profile}>Issuer</External>
            <External url={item.priceUrl}>Pricing</External>
          </div>
          <Save item={item} marks={marks} />
        </li>
      ))}
    </ul>
  )
}

const skillOptions = Object.entries(topicNames)
  .filter(([id]) => records.some((c) => c.topics.includes(id)))
  .map(([id, label]) => ({ id, label }))
  .sort((a, b) => a.label.localeCompare(b.label, 'en'))
const sortOptions = [
  { id: 'asc', label: 'Lowest price' },
  { id: 'desc', label: 'Highest price' },
  { id: 'issuer', label: 'Provider' },
]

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
      <span>
        {options.find((o) => o.id === value)?.label ??
          label.replace(/^All /, '').replace(/^./, (c) => c.toUpperCase())}
      </span>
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
  const provider = providers.find((p) => p.id === params.get('provider'))?.id ?? ''
  const price = priceBands.find((b) => b.id === params.get('price'))?.id ?? ''
  const skill = skillOptions.find((s) => s.id === params.get('skill'))?.id ?? ''
  const sort = sortOptions.find((o) => o.id === params.get('sort'))?.id ?? ''
  const filtered = Boolean(query || domain || tier || provider || price || skill)
  const list = filterCatalog(source, query, domain, tier, provider, price, skill)
  list.sort((a, b) =>
    sort === 'issuer'
      ? byIssuer(a, b)
      : (sort === 'asc'
          ? a.usd - b.usd
          : sort === 'desc'
            ? b.usd - a.usd
            : a.label.localeCompare(b.label, 'en')) || byIssuer(a, b),
  )
  const compact = params.get('view') === 'list' || (!params.has('view') && page !== 'roadmap')
  const change = (patch: Record<string, string>) => replace(updatedLink(page, params, patch))
  const clear = () => change({ q: '', domain: '', tier: '', provider: '', price: '', skill: '' })
  const tierMode = provider === issuer || Boolean(tier)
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
                {records.length} certifications from {providers.length} providers across {domains.length}{' '}
                security domains.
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
              placeholder="Name or exam code"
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
            options={[...domains].sort((a, b) => a.label.localeCompare(b.label, 'en'))}
            onChange={(domain) => change({ domain })}
          />
          <SelectFilter
            icon={Building2}
            label="All providers"
            value={provider}
            options={providers}
            onChange={(v) => change({ provider: v, tier: v === issuer ? tier : '' })}
          />
          <SelectFilter
            icon={DollarSign}
            label="All prices"
            value={price}
            options={priceBands}
            onChange={(price) => change({ price })}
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
        <div className="toolbar extras">
          <SelectFilter
            icon={LucideTag}
            label="All skills"
            value={skill}
            options={skillOptions}
            onChange={(skill) => change({ skill })}
          />
          {(!provider || provider === issuer) && (
            <SelectFilter
              icon={SlidersHorizontal}
              label="All tiers"
              value={tier}
              options={tiers.map((t) => ({ id: t, label: 'CyberLAB · ' + titleCase(t) }))}
              onChange={(tier) => change({ tier })}
            />
          )}
          <SelectFilter
            icon={ArrowDownUp}
            label="Name A–Z"
            value={sort}
            options={sortOptions}
            onChange={(sort) => change({ sort })}
          />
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
          <a className="ml-auto text-button" href="#/methodology">
            Prices in USD · ≈ converted
          </a>
        </div>
        {list.length ? (
          compact ? (
            <ListView list={list} marks={marks} open={setDetail} />
          ) : (
            <Matrix tierMode={tierMode} list={list} marks={marks} open={setDetail} />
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
          Prices may cover an exam, several exams or a training package. Open a credential to see what the
          price includes. <a href="#/methodology">Read the methodology</a>
        </p>
      </div>
      {detail && <Drawer item={detail} marks={marks} close={() => setDetail(undefined)} />}
    </>
  )
}
