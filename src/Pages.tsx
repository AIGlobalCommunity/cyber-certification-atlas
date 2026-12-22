import { Coverage } from './Coverage.tsx'
import { FrameworkExamples, Trace } from './Evidence.tsx'
import { percent } from './metrics.ts'
import { comparePair } from './pairs.ts'
import { PairBreakdown } from './PairView.tsx'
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
  also,
  onChange,
}: {
  label: string
  item?: Credential
  other?: Credential
  also?: Credential
  onChange: (value: string) => void
}) {
  return (
    <section className="choice">
      <label>
        {label}
        <select aria-label={label} value={item?.slug ?? ''} onChange={(e) => onChange(e.target.value)}>
          <option value="">Select a certification</option>
          {records.map((c) => (
            <option key={c.slug} value={c.slug} disabled={c.slug === other?.slug || c.slug === also?.slug}>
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
        <h2 id="alignment">Mapped topic coverage</h2>
        <p role="status">
          <b className="coverage-percent">{percent(result.overlap.length, target.topics.length)}</b>{' '}
          {candidate.label} shares{' '}
          <strong>
            {result.overlap.length} of {target.topics.length}
          </strong>{' '}
          mapped topics with {target.label}. Unconfirmed topics may still be covered.
        </p>
        <div className="differences">
          {sections.map((s) => (
            <section key={s.label}>
              <h3>{s.label}</h3>
              {s.ids.length ? <Skills ids={s.ids} /> : <p>{s.empty}</p>}
            </section>
          ))}
        </div>
        <Trace key={target.slug + candidate.slug} target={target} others={[candidate]} />
        <p className="note">
          Topic coverage cannot establish assessment depth or formal equivalence. Check the original
          objectives and any required practical exams.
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
  const two = params.get('mode') === 'pair' || !!params.get('second')
  const choice = find(params.get('second') ?? '')
  const second = choice === target || choice === other ? undefined : choice
  const comparison = two && target && other && second ? comparePair(target, other, second) : null
  const setPair = (a = '', b = '', c = '', pairMode = two) => {
    location.hash = link('compare', { target: a, candidate: b, second: c, mode: pairMode ? 'pair' : '' })
  }
  return (
    <>
      <h1>Compare certifications</h1>
      <p>Compare the topics and prices of a target certification against one or two alternatives.</p>
      {target && (
        <a
          className="external mb-4"
          href={link('coverage', { target: target.slug, mode: two ? 'pair' : '' })}
        >
          All comparisons for {target.label} <ArrowRight size={14} />
        </a>
      )}
      <div className="compare-mode" role="group" aria-label="Comparison mode">
        <button aria-pressed={!two} onClick={() => setPair(target?.slug, other?.slug, '', false)}>
          One vs one
        </button>
        <button aria-pressed={two} onClick={() => setPair(target?.slug, other?.slug, second?.slug, true)}>
          One vs two
        </button>
      </div>
      <div className={'comparison' + (two ? ' three-picks' : '')}>
        <Pick
          item={target}
          other={other}
          also={second}
          label="Target certification"
          onChange={(v) => setPair(v, other?.slug, second?.slug)}
        />
        {!two && (
          <button
            className="icon-btn swap"
            title="Swap certifications"
            aria-label="Swap certifications"
            disabled={!target && !other}
            onClick={() => setPair(other?.slug, target?.slug)}
          >
            <ArrowLeftRight size={20} />
          </button>
        )}
        <Pick
          item={other}
          other={target}
          also={second}
          label={two ? 'First alternative' : 'Alternative certification'}
          onChange={(v) => setPair(target?.slug, v, second?.slug)}
        />
        {two && (
          <Pick
            item={second}
            other={target}
            also={other}
            label="Second alternative"
            onChange={(v) => setPair(target?.slug, other?.slug, v)}
          />
        )}
      </div>
      {two && !comparison && (
        <p role="status">Select three different certifications to see the combined coverage.</p>
      )}
      {comparison && target && <PairBreakdown target={target} pair={comparison} />}
      {!two && target && other && <Alignment target={target} candidate={other} />}
      {(target || other || second) && (
        <div className={'pair-details' + (two ? ' three-picks' : '')}>
          {target && <CompareFacts item={target} />}
          {other && <CompareFacts item={other} />}
          {second && <CompareFacts item={second} />}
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
            Use these references to interpret a mapped topic. Similar roles alone never increase coverage.
          </p>
          <div className="resource-grid">
            <section>
              <Network size={24} />
              <h2>NIST NICE</h2>
              <p>
                NICE Framework Components 2.2.0 describe work roles, tasks, knowledge and skills. When all
                participants have publisher mappings, we also count distinct shared identifiers separately by
                type.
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
                competencies each one requires. A shared role can include different skills and levels of
                responsibility.
              </p>
              <External url="https://www.enisa.europa.eu/topics/skills-and-competences/skills-development/european-cybersecurity-skills-framework-ecsf">
                ENISA reference
              </External>
            </section>
          </div>
          <FrameworkExamples />
        </>
      )
    case 'methodology':
      return (
        <article>
          <h1>Methodology</h1>
          <p>
            Choose the credential you want to understand as the target. Each percentage describes how much of
            its mapped syllabus appears elsewhere. Reversing the comparison changes the denominator.
          </p>
          <h2>Mapped topic coverage · version {method}</h2>
          <p>
            We group public issuer material into 73 common topics. Each mapped target topic counts once. We
            divide the number of shared topics by the number of mapped target topics, multiply by 100 and
            round to one decimal place. A pair uses the union of both alternatives. Extra topics do not
            increase the result.
          </p>
          <p>
            For example, PJPT shares three of the five mapped PNPT topics (60%). PORP shares two (40%). They
            have one target topic in common, so together they cover four of five (80%). The live briefing
            remains unconfirmed in this pair.
          </p>
          <h2>How to read the evidence</h2>
          <p>
            Exam requirements include published objectives, official exam domains and required tasks. Outline
            / course marks broader descriptions or training material. Check the edition and notes for every
            participant. The topic list is selective. Unmapped objectives and sections are outside the
            denominator. A missing match means unconfirmed coverage.
          </p>
          <p>
            One broad topic may represent different tools, levels or workloads. Exam weights, fees, test
            formats and practical depth do not affect these percentages. A 100% result can still leave
            important requirements untested. Review each topic against the original sources.
          </p>
          <h2>All comparisons</h2>
          <p>
            The{' '}
            <a className="external" href="#/coverage">
              coverage report
            </a>{' '}
            compares every target against every other credential and every unordered pair of two other
            credentials. Scores sort from highest to lowest. Ties favor pairs with a unique contribution from
            each member, then fewer extra topics, more alternatives in the target domain and alphabetical
            provider and title. The gain compares the best pair to the best single. Profiles use the narrower
            suggestion rules below.
          </p>
          <h2>NICE and ECSF</h2>
          <p>
            Our{' '}
            <a className="external" href="#/frameworks">
              framework examples
            </a>{' '}
            give context for the 73 topics. They have no numerical weight. The 24 CyberLAB programs also
            declare NICE identifiers and ECSF roles per objective. For comparisons entirely within that set,
            we report separate overlaps for knowledge, skills and tasks using the same target-based formula
            with distinct issuer IDs. A valid identifier does not establish that the issuer has mapped the
            objective correctly. We do not infer IDs for other credentials or translate job titles into
            points.
          </p>
          <h2>Which profiles appear together?</h2>
          <p>
            In the same domain we show profiles with at least one shared topic. Across domains we require at
            least three. We order by the number shared, then by provider and short title alphabetically. These
            are leads for further review. No issuer gets a preference, including CyberLAB Academy, which
            develops this site.
          </p>
          <h2>One target and two alternatives</h2>
          <p>
            We combine the topics listed for the two alternatives and count each topic once. The result shows
            which target topics appear only in the first, only in the second, in both or in neither. We also
            flag additional topics outside the selected target list. Matching all listed target topics does
            not establish that exams are interchangeable.
          </p>
          <p>
            To appear in a suggested pair, each certificate must contribute at least one target topic that the
            other lacks. Each needs two target topics in common, or one when it belongs to the target domain.
            We show pairs with the greatest number of distinct target topics. Closest fit favors pairs with no
            additional topics, then the same domain, then fewer additional topics, then a more even split of
            unique contributions. Provider and title break remaining ties alphabetically.
          </p>
          <p>
            Within target shows pairs whose combined topic list fits entirely inside the target, even if it is
            shorter. Lowest cost sorts the pairs with maximum coverage by combined price. It adds displayed
            USD amounts, including any rounding. A pair may include different regions or training packages.
            Review both fee notes before budgeting. Choose One vs two to test any two distinct alternatives
            yourself.
          </p>
          <h2>Separate proposal for future depth review</h2>
          <p>
            This proposed model is inactive. Reviewers would first verify exam editions, objectives, context
            and assessment format. Depth ranges from 1 for explanation to 2 for application and 3 for analysis
            or design. Each target skill receives its share of published objective weights, or equal weight
            when no weights are available.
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
            PLN per USD. One GBP equals {fx.pln.GBP} PLN. We round CyberLAB Academy fees to the nearest dollar
            and other estimates to the nearest cent. The exchange rate is fixed to this snapshot.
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
          <h2>What the Atlas includes</h2>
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
          <h2>Syllabus coverage · 22 Dec 2026</h2>
          <p>
            Added source sections, single and pair percentages, coverage rankings and framework references.
            Publisher-declared NICE overlaps are shown separately when available.
          </p>
          <h2>Two-certificate comparisons</h2>
          <p>
            Profiles show complementary pairs, coverage by topic and combined prices. You can compare any two
            alternatives with a target. CyberLAB prices now display in whole US dollars.
          </p>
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
  replace,
  page,
  slug,
  params,
  marks,
}: {
  replace: (value: string) => void
  page: string
  slug: string
  params: URLSearchParams
  marks: Bookmarks
}) {
  const drilldown = page === 'coverage' && !!params.get('target')
  const item = page === 'certification' ? find(slug) : undefined
  return (
    <div
      className={'wrap inner ' + (page === 'compare' ? 'wide' : page === 'coverage' ? 'coverage-wrap' : '')}
    >
      <a className="back" href={drilldown ? '#/coverage' : '#/roadmap'}>
        <ChevronLeft size={17} />
        {drilldown ? 'All targets' : 'Roadmap'}
      </a>
      {item ? (
        <Profile item={item} marks={marks} full />
      ) : page === 'coverage' ? (
        <Coverage params={params} replace={replace} />
      ) : page === 'compare' ? (
        <Comparison params={params} />
      ) : (
        <Resources page={page} />
      )}
    </div>
  )
}
