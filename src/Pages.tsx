import {
  ArrowLeftRight,
  ArrowRight,
  BookOpen,
  ChevronLeft,
  Compass,
  Info,
  ListChecks,
  Network,
} from 'lucide-react'
import { find, records, type Credential } from './catalog.ts'
import { link } from './routes.ts'
import { External, Facts, Profile, type Bookmarks } from './ui.tsx'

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
              {c.label}
            </option>
          ))}
        </select>
      </label>
      {item && (
        <>
          <Facts item={item} />
          <a className="external mt-4" href={link('certification/' + item.slug)}>
            View full profile
            <ArrowRight size={16} />
          </a>
        </>
      )}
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
      <p>Choose the credential you’re aiming for and an alternative to review side by side.</p>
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
      {target && other && (
        <div className="info-box" role="status">
          <Info size={20} />
          <div>
            <h2>Competency alignment</h2>
            <p>
              There is not enough verified evidence to calculate how much of {target.label} is covered by{' '}
              {other.label}.
            </p>
            <a href="#/methodology" className="external mt-3">
              How we assess alignment
              <ArrowRight size={16} />
            </a>
          </div>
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
          <h2>Reading the preview</h2>
          <p>
            These 24 records come from the CyberLAB catalog snapshot reviewed on 22 December 2026. Each
            credential has a proposed domain. The roadmap groups related domains into broader security areas.
          </p>
          <p>
            Foundational, Professional and Specialist are CyberLAB’s tiers. The Atlas difficulty ratings are
            pending review. Syllabus objective counts alone cannot determine difficulty or alignment.
          </p>
          <h2>How we assess alternatives</h2>
          <p>
            Reviewers will match documented exam objectives to shared competencies and compare the required
            depth. Unknown evidence stays separate from a confirmed gap. Any critical gap prevents a
            recommendation.
          </p>
          <p>
            Each provider follows the same criteria. NICE and ECSF mappings will be shown separately. Similar
            scope does not establish formal equivalence, endorsement or employer acceptance.
          </p>
          <External url="https://github.com/AIGlobalCommunity/cyber-certification-atlas/blob/main/docs/stage-01/methodology.md">
            Detailed methodology
          </External>
        </article>
      )
    case 'providers':
      return (
        <article>
          <h1>Providers</h1>
          <h2>CyberLAB Academy</h2>
          <p>
            CyberLAB Academy develops the Atlas and provides all 24 credentials in this preview. External
            providers will be added after source review.
          </p>
          <a className="primary" href="#/explore">
            Explore certifications
            <ArrowRight size={16} />
          </a>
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
            You can search, filter and compare 24 CyberLAB profiles. Other providers, assessed skills and
            validated alternatives are outside this preview.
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
