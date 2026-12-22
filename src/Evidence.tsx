import { useState } from 'react'
import { ExternalLink } from 'lucide-react'
import { type Credential, find, topicNames } from './catalog.ts'
import { declaredOverlap } from './metrics.ts'
import { link } from './routes.ts'
import referenceData from '../data/syllabi/references.json' with { type: 'json' }
import crosswalks from '../data/syllabi/crosswalks.json' with { type: 'json' }

export const references: Record<string, { id: string; statement: string; role: string }> = referenceData
export const sourceKind = (c: Credential) =>
  c.evidence.kind === 'objectives' ? 'Exam requirements' : 'Outline / course'
export const niceUrl =
  'https://csrc.nist.gov/csrc/media/Projects/cprt/documents/nice/v2-2-0_nf_components.json'
export function hasUnmapped(c: Credential) {
  return c.evidence.sections.some((s) => !s.topics.length || s.objectives?.some((o) => !o.topics.length))
}
export function Syllabus({ item }: { item: Credential }) {
  const { evidence: e } = item
  const [open, setOpen] = useState(false)
  const pair = crosswalks.find((p) => p.target === item.slug || p.candidate === item.slug)
  const partner = pair && find(pair.target === item.slug ? pair.candidate : pair.target)
  const unmapped = e.sections.filter((s) => !s.topics.length).length
  const skipped = e.sections.flatMap((s) => s.objectives ?? []).filter((o) => !o.topics.length).length
  return (
    <div className="source-proof">
      <strong>
        {sourceKind(item)} · {item.topics.length} mapped skills
      </strong>
      <p>{e.edition}</p>
      <div className="source-row">
        <a className="external" href={e.url} target="_blank" rel="noopener noreferrer">
          Official scope <ExternalLink size={14} />
        </a>
        {e.examUrl && (
          <a className="external" href={e.examUrl} target="_blank" rel="noopener noreferrer">
            Additional source <ExternalLink size={14} />
          </a>
        )}
        {pair && partner && (
          <a className="external" href={link('compare', { target: pair.target, candidate: pair.candidate })}>
            Compare sections with {partner.name}
          </a>
        )}
      </div>
      <p>{e.note}</p>
      {skipped > 0 && <p>{skipped} objectives could not be mapped and are outside the calculation.</p>}
      {unmapped > 0 && (
        <p>
          {unmapped} of {e.sections.length} sections have no mapped skill and are outside the calculation.
        </p>
      )}
      <details onToggle={(event) => setOpen(event.currentTarget.open)}>
        <summary>Review {e.sections.length} source sections</summary>
        {open &&
          e.sections.map((s, i) => (
            <div className="scope-section" key={i}>
              <strong>{s.title}</strong>
              <p>{s.topics.map((k) => topicNames[k]).join(' · ') || 'Outside the mapped vocabulary'}</p>
              {s.objectives && (
                <details>
                  <summary>{s.objectives.length} issuer objectives</summary>
                  {s.objectives.map((o) => (
                    <div key={o.id}>
                      <b>{o.id}</b> {o.topics.map((k) => topicNames[k]).join(' · ') || 'Unmapped'}
                      <br />
                      NICE · {[...new Set(o.nice)].join(', ') || '—'}
                      <br />
                      ECSF · {o.ecsf.join(', ') || '—'}
                    </div>
                  ))}
                </details>
              )}
            </div>
          ))}
      </details>
    </div>
  )
}

function SectionCrosswalk({ first, second }: { first: Credential; second: Credential }) {
  const pair = crosswalks.find(
    (p) =>
      (p.target === first.slug && p.candidate === second.slug) ||
      (p.target === second.slug && p.candidate === first.slug),
  )
  if (!pair) return null
  const vendor = first.slug === pair.target ? first : second
  const academy = first.slug === pair.candidate ? first : second
  const scope = vendor.evidence
  const objectiveIds = new Set(academy.evidence.sections.flatMap((s) => s.objectives?.map((o) => o.id) ?? []))
  return (
    <details>
      <summary>Compare {vendor.label} sections with CyberLAB objectives</summary>
      <p>
        This editorial guide follows the order of the {vendor.name} syllabus in either comparison direction.
        The links show where {academy.name} addresses each section. They add no points to the score.
        Exam tasks, depth and recognition may differ. No issuer endorsement is implied.
      </p>
      {pair.scopeNote && <p><b>Assessment scope</b> · {pair.scopeNote}</p>}
      <div className="source-row">
        <a className="external" href={scope.url} target="_blank" rel="noopener noreferrer">
          {vendor.label} · {scope.edition} <ExternalLink size={14} />
        </a>
        {scope.examUrl && (
          <a className="external" href={scope.examUrl} target="_blank" rel="noopener noreferrer">
            {vendor.label} additional source <ExternalLink size={14} />
          </a>
        )}
      </div>
      {scope.sections.map((section, index) => {
        const row = pair.sections[index]
        const ids = row?.ids.filter((id) => objectiveIds.has(id)) ?? []
        return (
          <div className="trace-item" key={section.title}>
            <strong>{section.title}</strong>
            <p>{row?.evidence || 'No section evidence recorded.'}</p>
            <div className="source-row">
              {ids.length ? ids.map((id) => (
                <a
                  key={id}
                  href={new URL('#cel-' + id.replace('.', '-'), academy.syllabus).href}
                  aria-label={academy.name + ' objective ' + id + ' (opens in a new tab)'}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  Objective {id}
                </a>
              )) : 'No confirmed objective link.'}
            </div>
          </div>
        )
      })}
    </details>
  )
}

export function Trace({ target, others }: { target: Credential; others: Credential[] }) {
  const [open, setOpen] = useState(false)
  const codes = declaredOverlap(target, others)
  const participants = [target, ...others]
  const commonRoles = target.ecsf.filter((role) => others.some((c) => c.ecsf.includes(role)))
  const alternativeIds = new Set(others.flatMap((o) => o.nice))
  const withGaps = participants.filter(hasUnmapped)
  return (
    <div className="trace">
      <p className="note">
        <b>Source basis</b> ·{' '}
        {participants.map((c) => c.label + ' (' + sourceKind(c).toLowerCase() + ')').join(' · ')}
      </p>
      {participants.some((c) => c.evidence.kind === 'outline') && (
        <p className="note">Includes an outline or course scope. It may differ from the actual exam.</p>
      )}
      {!!withGaps.length && (
        <p className="note">
          Some sections or objectives fall outside the topic list for{' '}
          {withGaps.map((c) => c.label).join(', ')}. See the syllabus notes below.
        </p>
      )}
      {others.length === 1 && <SectionCrosswalk first={target} second={others[0]!} />}
      {codes && (
        <div className="code-matches">
          <b>NICE 2.2.0 · issuer-declared ID overlap</b>
          <div>
            {codes.map(({ prefix, hits, total, value }) => (
              <span key={prefix}>
                {{ K: 'Knowledge', S: 'Skills', T: 'Tasks' }[prefix]} <b>{value}</b> ({hits}/{total})
              </span>
            ))}
          </div>
          <small>
            Distinct IDs from CyberLAB syllabi. These figures are separate from syllabus coverage and do not
            assess proficiency.
          </small>
          <details>
            <summary>Inspect NICE identifiers and ECSF roles</summary>
            {codes.map(({ prefix }) => {
              const ids = target.nice.filter((id) => id.startsWith(prefix))
              return (
                <div key={prefix}>
                  <p>
                    <b>{prefix} · Shared</b> {ids.filter((id) => alternativeIds.has(id)).join(', ') || 'None'}
                  </p>
                  <p>
                    <b>{prefix} · Unconfirmed</b>{' '}
                    {ids.filter((id) => !alternativeIds.has(id)).join(', ') || 'None'}
                  </p>
                </div>
              )
            })}
            <p>
              <b>Shared ECSF roles</b> · {commonRoles.join(', ') || 'None'}
            </p>
            <p>
              <b>Other target roles</b> ·{' '}
              {target.ecsf.filter((role) => !commonRoles.includes(role)).join(', ') || 'None'}
            </p>
            <small>
              A role appears here when at least one objective declares it. Roles contribute no points.
            </small>
          </details>
        </div>
      )}
      <details onToggle={(event) => setOpen(event.currentTarget.open)}>
        <summary>Check the evidence for each target skill</summary>
        {open &&
          target.topics.map((id) => (
            <div key={id} className="trace-item">
              <b>{topicNames[id]}</b>
              {participants.map((c) => {
                const sections = c.evidence.sections.filter((s) => s.topics.includes(id))
                return (
                  <p key={c.slug}>
                    <a href={c.evidence.url} target="_blank" rel="noopener noreferrer">
                      {c.label}
                    </a>
                    {c.evidence.examUrl && (
                      <>
                        {' '}
                        (
                        <a href={c.evidence.examUrl} target="_blank" rel="noopener noreferrer">
                          additional source
                        </a>
                        )
                      </>
                    )}{' '}
                    ·{' '}
                    {sections
                      .map((s) => {
                        const ids = s.objectives?.filter((o) => o.topics.includes(id)).map((o) => o.id)
                        return s.title + (ids?.length ? ' (' + ids.join(', ') + ')' : '')
                      })
                      .join(' / ') || 'Unconfirmed in mapped sections'}
                  </p>
                )
              })}
              <small>
                Context only · NICE {references[id]!.id} · ECSF {references[id]!.role}
              </small>
            </div>
          ))}
      </details>
    </div>
  )
}

export function FrameworkExamples() {
  return (
    <div className="source-proof">
      <h2>Reference examples by skill</h2>
      <p>
        Each topic has one illustrative NICE statement and one ECSF role selected for this review. A
        reference can be broader or narrower than the skill. These examples contribute no points. Only issuer
        declarations are used for separate ID comparisons.
      </p>
      <a className="external" target="_blank" rel="noopener noreferrer" href={niceUrl}>
        NIST data · 2.2.0 JSON <ExternalLink size={14} />
      </a>
      {Object.entries(references)
        .sort(([a], [b]) => topicNames[a]!.localeCompare(topicNames[b]!, 'en'))
        .map(([id, r]) => (
          <div className="scope-section" key={id}>
            <b>{topicNames[id]}</b>
            <p>
              NICE {r.id} · {r.statement}
            </p>
            <p>ECSF · {r.role}</p>
          </div>
        ))}
    </div>
  )
}
