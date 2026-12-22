import {
  ArrowLeftRight,
  ArrowRight,
  BookOpen,
  ChevronLeft,
  Compass,
  ListFilter,
  ListChecks,
  Network,
} from 'lucide-react'
import {
  find,
  records,
  type Credential,
  providers,
  fx,
  signedDate,
  issuer,
  reviewed,
  priceText,
} from './catalog.ts'
import { compareTopics, method } from './alignment.ts'
import { link } from './routes.ts'
import { External, Facts, Profile, Skills, type Bookmarks } from './ui.tsx'

function Pick({
  label,
  item,
  other,
  onChange,
}: {
  label: string
  item?: Credential
  other?: Credential
  onChange: (value: string) => void
}) {
  return (
    <section className="choice">
      <label>
        {label}
        <select aria-label={label} value={item?.slug ?? ''} onChange={(e) => onChange(e.target.value)}>
          <option value="">Select a certification</option>
          {records.map((c) => (
            <option key={c.slug} value={c.slug} disabled={c.slug === other?.slug}>
              {c.provider} · {c.label}
            </option>
          ))}
        </select>
      </label>
      {item && <p className="picked-fee">{priceText(item)} USD</p>}
    </section>
  )
}

function CompareFacts({ item }: { item: Credential }) {
  return (
    <section className="choice">
      <h2 className="text-lg">{item.name}</h2>
      <Facts item={item} />
      <a className="external mt-4" href={link('certification/' + item.slug)}>
        View full profile <ArrowRight size={16} />
      </a>
    </section>
  )
}

function Alignment({ target, candidate }: { target: Credential; candidate: Credential }) {
  const result = compareTopics(target, candidate)
  const sections = [
    { label: 'Shared topics', ids: result.overlap, empty: 'No common tags in these summaries.' },
    {
      label: 'Unconfirmed for ' + candidate.label,
      ids: result.unconfirmed,
      empty: 'All selected target topics are listed for both.',
    },
    {
      label: 'Additional topics in ' + candidate.label,
      ids: result.additional,
      empty: 'No additional topics listed.',
    },
  ]
  return (
    <section className="info-box" aria-labelledby="alignment">
      <div>
        <h2 id="alignment">Competency alignment</h2>
        <p role="status">
          {candidate.label} shares{' '}
          <strong>
            {result.overlap.length} of {target.topics.length}
          </strong>{' '}
          selected topics with {target.label}. Unconfirmed topics may still be covered.
        </p>
        <div className="differences">
          {sections.map((s) => (
            <section key={s.label}>
              <h3>{s.label}</h3>
              {s.ids.length ? <Skills ids={s.ids} /> : <p>{s.empty}</p>}
            </section>
          ))}
        </div>
        <p className="note">
          There is not enough verified evidence to score assessment depth or recommend a substitute. Check the
          original objectives and any required practical exams.
        </p>
        <a href="#/methodology" className="external mt-3">
          How we assess alignment
          <ArrowRight size={16} />
        </a>
      </div>
    </section>
  )
}

function Comparison({ params }: { params: URLSearchParams }) {
  const target = find(params.get('target') ?? '')
  const candidate = find(params.get('candidate') ?? '')
  const other = candidate === target ? undefined : candidate
  const setPair = (a = '', b = '') => {
    location.hash = link('compare', { target: a, candidate: b })
  }
  return (
    <>
      <h1>Compare certifications</h1>
      <p>Select a target and an alternative to compare topics, prices and exam requirements.</p>
      <div className="comparison">
        <Pick
          item={target}
          other={other}
          label="Target certification"
          onChange={(v) => setPair(v, other?.slug)}
        />
        <button
          className="icon-btn swap"
          title="Swap certifications"
          aria-label="Swap certifications"
          disabled={!target && !other}
          onClick={() => setPair(other?.slug, target?.slug)}
        >
          <ArrowLeftRight size={20} />
        </button>
        <Pick
          item={other}
          other={target}
          label="Alternative certification"
          onChange={(v) => setPair(target?.slug, v)}
        />
      </div>
      {target && other && <Alignment target={target} candidate={other} />}
      {(target || other) && (
        <div className="pair-details">
          {target && <CompareFacts item={target} />}
          {other && <CompareFacts item={other} />}
        </div>
      )}
    </>
  )
}

const pathways = [
  [
    'Security operations',
    'security-operations',
    'Explore monitoring, alert analysis and security operations.',
  ],
  [
    'Security architecture',
    'security-architecture',
    'Explore the design and assessment of security controls.',
  ],
  ['Digital forensics', 'digital-forensics', 'Explore evidence handling and digital investigations.'],
  ['AI security', 'ai-security', 'Explore the security and governance of AI systems.'],
] as const

function Resources({ page }: { page: string }) {
  switch (page) {
    case 'career-paths':
      return (
        <>
          <h1>Career paths</h1>
          <p>
            Choose an area of work to explore relevant credentials. These starting points do not imply a
            required sequence.
          </p>
          <div className="resource-grid">
            {pathways.map(([title, domain, desc]) => (
              <a key={domain} href={link('explore', { domain })}>
                <Compass size={23} />
                <h2>{title}</h2>
                <p>{desc}</p>
                <span className="external">
                  Explore certifications
                  <ArrowRight size={16} />
                </span>
              </a>
            ))}
          </div>
        </>
      )
    case 'frameworks':
      return (
        <>
          <h1>Skills frameworks</h1>
          <p>
            The Atlas will use two frameworks to describe the work a certification covers. Role mappings are
            pending review.
          </p>
          <div className="resource-grid">
            <section>
              <Network size={24} />
              <h2>NIST NICE</h2>
              <p>
                Work roles, tasks, knowledge and skills. The planned starting point is NICE Framework
                Components 2.2.0.
              </p>
              <External url="https://www.nist.gov/itl/applied-cybersecurity/nice/nice-framework-resource-center/nice-framework-current-versions">
                NIST reference
              </External>
            </section>
            <section>
              <BookOpen size={24} />
              <h2>ENISA ECSF</h2>
              <p>
                The European Cybersecurity Skills Framework describes 12 professional role profiles and the
                competencies each one requires.
              </p>
              <External url="https://www.enisa.europa.eu/topics/skills-and-competences/skills-development/european-cybersecurity-skills-framework-ecsf">
                ENISA reference
              </External>
            </section>
          </div>
        </>
      )
    case 'methodology':
      return (
        <article>
          <h1>Methodology</h1>
          <p>
            The Atlas asks how much of a target certification’s assessed scope is also covered by another
            credential. Changing the target can change the answer.
          </p>
          <h2>Topic comparison · version {method}</h2>
          <p>
            We tag a selection of skills described in each issuer’s published materials. Each skill counts
            once. Open an issuer profile or syllabus to check the original scope. A shared tag indicates a
            topic in common. It cannot establish the depth of assessment.
          </p>
          <p>
            For a target with six selected topics, a credential sharing three displays “3 of 6”. If the second
            credential lists four topics, reversing the comparison gives “3 of 4”. An unlisted topic is
            unknown unless the issuer explicitly rules it out.
          </p>
          <h2>Which profiles appear together?</h2>
          <p>
            In the same domain we show profiles with at least one shared topic. Across domains we require at
            least three. We order by the number shared, then by provider and short title alphabetically. These
            are leads for further review. No issuer gets a preference, including CyberLAB Academy, which
            develops this site.
          </p>
          <h2>When can a credential be recommended?</h2>
          <p>
            Reviewers must first verify exam editions, objectives, context and assessment format. Depth ranges
            from 1 for explanation to 2 for application and 3 for analysis or design. Each target skill
            receives its share of published objective weights, or equal weight when no weights are available.
          </p>
          <p>
            Divide candidate depth by required depth and cap each contribution at one. A confirmed gap
            contributes zero. Unknowns range from zero to one, giving lower and upper bounds. The known share
            of the target weight measures evidence completeness.
          </p>
          <p>
            Proposed thresholds require independent review, current editions, at least 90% known weight, at
            least 75% lower-bound coverage, full coverage of critical skills and compatible assessment
            formats. No pair in this snapshot has passed that review. Neither counts nor scores establish
            equivalence, endorsement or employer acceptance.
          </p>
          <h2>What the price includes</h2>
          <p>
            Prices reflect issuer listings reviewed on {signedDate(reviewed)}. We use US or international
            standard fees where available, before any extra local taxes. We identify training bundles, paid
            prerequisites and multiple-exam paths separately in the fee notes. Check the issuer’s price before
            booking. Discounts, regional eligibility and renewal terms vary.
          </p>
          <p>
            ≈ marks an estimate. We multiply the original amount by its PLN rate and divide by {fx.pln.USD}{' '}
            PLN per USD. One GBP equals {fx.pln.GBP} PLN. Values are rounded to the nearest cent. The exchange
            rate is fixed to this snapshot.
          </p>
          <div className="source-row">
            <External url={fx.source}>
              NBP table {fx.table} · {signedDate(fx.date)}
            </External>
            <External url="https://github.com/AIGlobalCommunity/cyber-certification-atlas/blob/main/docs/stage-01/methodology.md">
              Scoring specification
            </External>
          </div>
        </article>
      )
    case 'providers':
      return (
        <article>
          <h1>Providers</h1>
          <p>{issuer} develops the Atlas. The same topic and pricing rules apply to every provider.</p>
          <div className="providers">
            {providers.map(({ id }) => (
              <a key={id} href={link('explore', { provider: id })}>
                <ListFilter size={16} />
                {id}
                <span className="count">{records.filter((c) => c.provider === id).length}</span>
              </a>
            ))}
          </div>
        </article>
      )
    case 'about':
      return (
        <article>
          <h1>About the Atlas</h1>
          <p>
            Cyber Certification Atlas is a free reference developed by CyberLAB Academy. It helps you explore
            certification scope and compare available information.
          </p>
          <h2>What this preview includes</h2>
          <p>
            Compare {records.length} credentials from {providers.length} providers by selected skills and
            listed fees. Independent validation of assessment depth is pending.
          </p>
          <h2>Privacy</h2>
          <p>
            Saved certifications stay in this browser. You can remove them from Saved. No account is needed.
          </p>
          <a className="external" href="#/methodology">
            Read the methodology
            <ArrowRight size={16} />
          </a>
        </article>
      )
    case 'changes':
      return (
        <article>
          <h1>Change log</h1>
          <h2>International catalog · {signedDate(reviewed)}</h2>
          <p>
            Added {records.filter((c) => c.provider !== issuer).length} external credentials, issuer and
            pricing links, USD conversions and comparisons by selected syllabus topic.
          </p>
          <h2>Portal preview</h2>
          <p>
            Added the English portal, roadmap, searchable list, saved credentials and a side-by-side view of
            catalog facts.
          </p>
          <h2>Project foundation</h2>
          <p>Recorded the source inventory for 24 certifications and drafted the comparison methodology.</p>
        </article>
      )
    default:
      return (
        <div className="empty-state">
          <ListChecks size={28} />
          <h1>Page not found</h1>
          <a href="#/roadmap" className="primary">
            Back to roadmap
            <ArrowRight size={16} />
          </a>
        </div>
      )
  }
}

export default function Pages({
  page,
  slug,
  params,
  marks,
}: {
  page: string
  slug: string
  params: URLSearchParams
  marks: Bookmarks
}) {
  const item = page === 'certification' ? find(slug) : undefined
  return (
    <div className={'wrap inner ' + (page === 'compare' ? 'wide' : '')}>
      <a className="back" href="#/roadmap">
        <ChevronLeft size={17} />
        Roadmap
      </a>
      {item ? (
        <Profile item={item} marks={marks} full />
      ) : page === 'compare' ? (
        <Comparison params={params} />
      ) : (
        <Resources page={page} />
      )}
    </div>
  )
}
