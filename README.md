# Cyber Certification Atlas

An English-language, vendor-neutral cybersecurity certification roadmap and evidence-based comparison project, developed by CyberLAB Academy.

**[Cyber Certification Atlas](https://aiglobalcommunity.github.io/cyber-certification-atlas/)** — [Catalog and methodology](docs/stage-03/README.md) · [USD prices and official links](docs/stage-03/prices.md) · [Tests](docs/stage-03/review.md)

Browse 135 entries from 21 providers across 20 domains. Compare selected syllabus topics and prices for one or two alternatives, then save credentials locally. [View the PNPT, PJPT and PORP example](https://aiglobalcommunity.github.io/cyber-certification-atlas/#/compare?target=tcm-pnpt&candidate=tcm-pjpt&second=tcm-porp&mode=pair).

See the [syllabus coverage review](docs/syllabus-coverage.md) for [live results](https://aiglobalcommunity.github.io/cyber-certification-atlas/#/coverage) and reproduction steps.

## Quick start

Use Node.js 24. From the repository root, run the following commands.

```sh
npm ci
npm run check
npm run dev
```

Open the project URL printed by Vite. Its default path is `/cyber-certification-atlas/`. The [Stage 02 guide](docs/stage-02/README.md) covers browser tests, hash navigation, limitations and the manual-only deployment workflow.

## Goal

Explore certifications by cybersecurity domain, difficulty and provider; select any certification to find other credentials with documented competency overlap. Compare in both directions, see missing competencies and source evidence, and plan career pathways using NIST NICE and ENISA ECSF.

- 24 CyberLAB credentials, alongside a first-release target of 100 external credentials and eventual target of 500+.
- 20 domains, five proposed Atlas difficulty bands, independent of provider labels.
- Free, English-language, read-only reference portal; no purchase, payment, exam booking or account credentials on GitHub Pages.
- React, TypeScript, Vite and Tailwind CSS; separate Supabase editorial datastore planned.
- All providers evaluated under the same evidence rules. CyberLAB's ownership and any conflicts of interest will be disclosed.

## Stage 01 deliverables

- [Requirements and competitive analysis](docs/stage-01/requirements.md)
- [Architecture and security](docs/stage-01/architecture.md)
- [Data model and publishing contract](docs/stage-01/data-model.md)
- [Comparison methodology](docs/stage-01/methodology.md)
- [English UX and design specification](docs/stage-01/ux.md)
- [18-stage delivery plan](docs/stage-01/roadmap.md)
- [Source register and editorial policy](docs/stage-01/sources.md)
- [CyberLAB draft inventory (24)](data/drafts/cyberlab-inventory.json)
- [Stage 01 review and acceptance report](docs/stage-01/review.md)
- [Runnable specification checks](tests/stage-01-validation.mjs) — `node --test tests/stage-01-validation.mjs`

## Status and boundaries

Browsing the catalogue does not require a database or Academy account. Optional, consent-based visit statistics use a separately namespaced aggregate counter on shared infrastructure; the catalogue remains usable without it. Topic matches do not establish equivalence.
