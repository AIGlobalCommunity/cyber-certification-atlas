# Delivery plan — 18 stages
Each stage has a scoped branch or logical commit, local checks and a documented review. No production deployment/migration without explicit approval; minimize GitHub Actions by running local checks and batching manual releases. Independent editorial/security review gates before the first public scoring release.

| Stage | Scope | Deliverables and gate |
| --- | --- | --- |
| 01 | Foundation | Requirements, competition notes, architecture, schema, UX, methodology, evidence register, 24-card draft inventory, review. No deployment. |
| 02 | Project scaffold | React/TS/Vite/Tailwind, pinned lockfile, app shell, tests, proposed manual Pages workflow, base-path and hash-routing smoke tests. No workflow dispatch. |
| 03 | Visual system | Original design tokens, navigation, responsive layouts, accessible components; screenshots and keyboard checks at four widths. |
| 04 | Editorial database | New separate Supabase project design/migration, local clean/upgrade tests, RLS/grants, publish snapshot protocol, advisors, rollback; hosted action only after approval. |
| 05 | Roadmap | Grid/list, filters, selected drawer, search and URL state; large fixture acceptance and keyboard tests. |
| 06 | CyberLAB catalog | Exact 24 official program profiles, reviewed English metadata, evidence and objective versions; reconcile stale catalog notes, price and exam format; no fabricated data. |
| 07 | External catalog I | 100 externally issued certifications from primary sources, 20+ providers target; QA dedup, version/lifecycle evidence. |
| 08 | External catalog II | Expand to 300 external records across domains, plan ingestion/QA for 500+; don't pad count. |
| 09 | Competency ontology | Independent normalized skill definitions, depth, aliases and dedupe; verify mappings and reviewer agreement. |
| 10 | NICE mappings | Adopt release snapshot, IDs, objective-to-TKS/role mapping, version change handling and role denominator tests. |
| 11 | ECSF mappings | Adopt release snapshot, 12 profiles, evidence/statement IDs; validate taxonomy and crosswalk limitations. |
| 12 | Alignment engine | Implement directional L/U/E, gates, categories and deterministic rank; synthetic/property tests and blinded pair calibration. |
| 13 | Alternative and compare UI | Full details, direction toggle, explainability, missingness, safeguards and source links; tests across providers. |
| 14 | Career paths | Role explorer and local path builder, evidence and gap display; no inferred prerequisites. |
| 15 | Gap and cost | Local portfolio export/clear, union coverage, original currency comparison, verified date; edge cases and privacy. |
| 16 | Editorial operations | Separate editorial access, review workflow, correction register, version tracking, snapshot exporter and rollback; RLS tests. |
| 17 | Audit | Independent content/methodology, affiliation neutrality, access-control, privacy, dependency and accessibility audit; 500-record load testing, full end-to-end flows. |
| 18 | Acceptance and launch | Fix all blocking issues, release checklist and approval, validate Pages build/URL and actual deployed data, backups/rollback and monitoring; user approval before publication. |

## Stage 01 exit criteria
- 24 distinct source-backed CyberLAB titles with 8/10/6 issuer tier; all source paths profiled.
- 20-domain taxonomy and 5-level rubric; unknown status defined.
- Architecture supports Pages static limitations, separate data store and privacy; no deploy or production migrations.
- Directional comparison contract, synthetic worked scenarios, unknown evidence handling, versioning, source policy, neutral provider-rules.
- English UI specification and 18 sequential testable stages.
- Document review and runnable Stage 01 inventory/method examples; no claim that application tests or migrations have run.
Stage 02 may start on acceptance of this baseline. Open decisions: final brand/trademark/domain/license, separate Supabase project choice, adopted difficulty rubric and methodology thresholds after calibration. No license grant is implied by a public repository.
