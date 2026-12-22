# Architecture and security
Stage 01 design only · no runtime, databases or migrations provisioned

## Chosen deployment model
- React + TypeScript + Vite + Tailwind CSS (pin current compatible packages, commit lockfile in Stage 02). Node LTS >=22 and TypeScript >=5. Verify package engine requirements when scaffolding.
- GitHub Pages serves a static, English-language reference frontend. Vite base: /cyber-certification-atlas/ while on the project URL. Hash-based routing initially; stable provider/credential/edition slugs and deep link tests. A custom domain, if approved, changes the base to /.
- An independent Supabase PostgreSQL project is the **editorial source of truth**, not the existing CyberLAB Academy database. Evaluate a validated JSON snapshot-first implementation: the public app reads versioned static published catalog, framework, and precomputed ranking files. This eliminates the need for public database credentials or network dependencies on every click, makes releases reproducible and is appropriate for hundreds of records.
- Optional live read-only public API later only if justified; stage 04 will validate grants/RLS even if no Data API exposure is needed. A separate restricted editorial client (or Supabase Dashboard for initial editors) is not part of the static public site; no privileged administration, login password, purchase, exam booking, enrollment, or payment from GitHub Pages.
- Editable catalog → validate + review (editorial space) → versioned published snapshot and comparison manifest → frontend build → explicitly approved Pages deploy. Restore prior release by reverting the snapshot/build and its version manifest. Never connect to Academy production credentials or modify its repo.

## Components and edges
| Component | Responsibility |
| --- | --- |
| Roadmap / search | Indexed static records, filtering, shareable URLs, accessible list and detail views |
| Profile / comparison | Select version, read ordered directional comparison index, explain gaps and evidence links |
| Framework explorer | Versioned NICE TKS/roles and ECSF role/statement identifiers |
| Local portfolio | Browser local storage only after explicit user action; no backend personal data |
| Editorial service | Source ingestion, dedupe, objective-review, version/change history, approval publication |
| Alignment engine | Pure deterministic versioned algorithm, input evidence checks, materialize top candidates and detailed results |
| Snapshot exporter | Schema validation, referential integrity, safe output, immutable manifest with version/hash/date |
| Hosting | GitHub Pages static assets; manual workflow_dispatch initially, no pull-request deploy |

Flow: current public issuer publications → editorial source register → verified normalized data → review/approval → sanitized static export → local tests → Pages artifact → user.
No personal identity, exam question bank, candidate attempts, internal credentials or instructor information in the Atlas data model.

## Scale and resilience
500 records means 249,500 possible ordered non-self pairs. Do not eagerly ship a large all-pairs JSON. Compute by indexed competency intersection; cache/materialize approved top candidates (up to 10 or more on demand) and versioned per-target detail, with a fallback scan over compact published competency maps. Keep unrelated candidates discoverable with filters. Split assets by domain/target; lazy-load detail. Set budget goals: <=250 KB gzip initial JS, <=500 KB gzip initial index per release, p95 local search/filter <=200 ms with 500-record fixture on reference mid-range laptop, test mobile/network. Measure rather than assert achieved.

Manifest includes schema version, snapshot ID, release timestamp, methodology version, framework release IDs, asset checksums. On index/detail version mismatch, disable comparison and prompt refresh. If a valid current local snapshot is available, show its date on failure; never silently present stale data as current. Preserve retired versions with visible lifecycle.

## Supabase conceptual controls
- Separate project for Atlas, least privilege and environment-specific configuration. Use non-exposed editorial schema; private raw/source notes and reviewer identity never exported. Disable anonymous writes and avoid direct public Data API unless required.
- Exposed objects, if later necessary, require explicit grants plus RLS. Only published safe rows/columns through reviewed public tables or security-invoker views on supported PostgreSQL. Revoke PUBLIC/default execute for privileged functions, disallow anon insert/update/delete; no reliance on user-editable metadata. Implement explicit publisher/reviewer authorization and two-person review; verify actual roles, RLS policy, grants and raw draft visibility using test roles. No SECURITY DEFINER function in public for convenience.
- Never put service_role, secret API keys, database credentials, tokens or passwords in source, environment exposed to client, logs, build artifact or static snapshot. If optional public client is added, only publishable key with limited grants/RLS. Keep editorial auth outside public Pages, use MFA, scoped access, audit and session handling.
- Escape issuer text, no raw HTML rendering, allow-list https external URLs, sanitize URLs and display provider text safely. Avoid third-party scripts and trackers initially; review CSP/meta limits and static hosting headers. Pin dependencies and workflows to reviewable versions/SHAs; no untrusted PR secrets, minimal token permissions, verify artifact contains only dist data.
- GitHub Pages is for the neutral, free informational portal. Its limits prohibit use primarily for commercial transactions/SaaS and sensitive transactions. Provider price info and unbiased links are reference information, not a checkout funnel. If monetization, sales or privileged features become primary, move them to appropriate hosting; re-check terms before launch.
- Stage 04 checks CLI version/help and current docs. Supabase has changed default table exposure and CLI targeting; explicitly review Data API grants even on new projects and never run hosted migration automatically. No SQL execution at Stage 01.

## Local-to-release gates
1. Stage 02 locally initialize frontend, verify lockfile/build/test, create manual deployment workflow with permissions contents:read, pages:write, id-token:write only where needed; confirm Actions settings and avoid unnecessary artifact consumption.
2. Stage 04 provision only new approved project; test migrations on clean local instance and upgrade fixtures. Check permissions/advisors; review changes before hosted application.
3. Release only after editorial validation, public snapshot review, accessibility/security tests, personal-data scan, and explicit release approval. A public code repository is not the same as a live Pages deployment.
4. No automatic scraping/import from competitors or existing production. Authorized read-only export of issuer-publication metadata with provenance; no internal Academy files in public snapshot.

## Technical references
- https://docs.github.com/en/pages/getting-started-with-github-pages/creating-a-github-pages-site
- https://docs.github.com/en/pages/getting-started-with-github-pages/github-pages-limits
- https://vite.dev/guide/static-deploy.html
- https://supabase.com/docs/guides/api/securing-your-api
- https://supabase.com/changelog/45329-breaking-change-tables-not-exposed-to-data-and-graphql-api-automatically
- https://supabase.com/changelog/supabase-cli-v3
