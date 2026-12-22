# English user experience and visual specification

## Design direction
An original, restrained, editorial atlas: pale neutral background (#F6F8FB), ink text (#14243A), teal interaction accent (#087E82), muted category accents plus labels (never color alone), fine dividers, readable system/locally bundled font. Desktop: compact header, left parameter panel, central domain/level matrix, right selected-profile drawer. Mobile: responsive domain tabs and accessible certification list; details open as a full-screen sheet. Distinct from the reference site's dense multicolored placement and artwork. No copied graphic, CSS or layout assets. Providers represented by plain text by default; only authorized logos later. No decorative badges or promotional copy.

## Information architecture
Primary navigation: Roadmap / Explore Certifications / Compare / Career Paths / Frameworks / Methodology.
Secondary: Providers, Change Log, Corrections, About (affiliation & independent evaluation disclosure).
Use proper page titles and URL state; Roadmap is the landing view. Avoid unnecessary onboarding. Core actions are prominent. The map shows real data only; any prototypes clearly label demonstration records.

## Desktop roadmap wireframe (structural, not pixels)
```
CYBER CERTIFICATION ATLAS     Roadmap   Explore   Compare   Career Paths   Frameworks
Search certifications...      Provider       Domain       Level   [Reset filters]
Browse by domain                      Foundational | Associate | Professional | Advanced | Expert | Unrated
Security Operations                   credential.. | ...
Incident Response                     ...          | ...
Digital Forensics                     ...          | ...
                                     [keyboard-focusable entries; one profile per credential/version]
Selection drawer: [Credential] [Provider] [Edition / evidence date]
    Overview | Competencies | Alternatives
    [View full profile] [Compare]
```
Rows are domains; levels are columns, with unknown as a separate bin. Horizontal scrolling is intentional on compact displays, with an alternate vertical list; no page-level horizontal overflow. Domain order independent of provider. Sticky matrix header/labels only if they don't trap focus.

## Primary interaction
- Click/Enter on a certification (any issuer) to open profile preview. Preserve search and scroll; Escape closes drawer and restores focus. Full detail is shareable.
- Show certification identity, version, lifecycle and evidence status first, official URL, level and exam facts when verified. Assessment scope and provider-defined tier separate. Display unknown values as 'Not verified'.
- Alternatives tab: explain 'How much of [target] does this certification cover?' then ranked eligible alternatives, a 'related options' section for non-eligible comparisons with reasons, and unresolved mapping status. Candidate name, provider, directional score/range, evidence completeness, key gaps and format. No fake percentage. Toggle reverse direction in compare view.
- Side-by-side comparison: heading 'Competency alignment' with target/candidate, direction selector, evidence date, methodology and completeness. Row labels aligned to matched competency IDs; Covered / Partial / Confirmed gap / Unknown with text/icon; exact framework code and links in detail. Critical requirements visually distinct. Expired exam versions marked.
- Role explorer: choose framework and release; select role; inspect tasks, knowledge, skill/competence coverage and caveats. Career builder uses local portfolio only after user action.
- Empty states: 'No certifications match your filters'; 'Not enough verified evidence to calculate alignment'; 'This exam edition has been retired'; 'No published snapshot available'. Retry and clear controls where useful.
- Footer: 'Developed by CyberLAB Academy. Competency alignment is assessed using a disclosed methodology; it does not imply official equivalence or endorsement.' Do not claim independent assessment before independent review actually occurs.

## Accessibility and responsive checks
English document lang=en; semantic headings, native buttons, focus-visible controls, skip link, landmarks, accessible names for acronyms, proper table headers, status updates via aria-live, focus restore. Meet WCAG 2.2 AA contrast and keyboard navigation; touch targets >=24 CSS px minimum with preferred 44, visible focus, prefers-reduced-motion. Matrix has accessible list fallback; no hover-only action. Validate 360/768/1280/1920 px, 200% zoom, keyboard, screen reader and high contrast. Long certificate names wrap or truncate with full accessible label; drawers and tables never obscure evidence. Design tokens and actual visual/compliance tests are Stage 03 and 17.
