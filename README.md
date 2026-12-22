# Cyber Certification Atlas

An English-language, vendor-neutral cybersecurity certification roadmap and evidence-based comparison project, developed by CyberLAB Academy.

**Current stage:** 01 — Project foundation. This repository is a planning baseline, not a live website or an accredited equivalency service.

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

No application has been deployed. No production database, Academy application or exam system is changed by this stage. No third-party cert data or proprietary roadmap artwork is copied. A draft inventory of issuer-publication metadata is not an authoritative live-price feed, competency mapping or claim of equivalence.

The proposed public URL, after deployment and configuration, is https://aiglobalcommunity.github.io/cyber-certification-atlas/. Release requires approval and completion of the applicable acceptance gates. License and brand/domain decisions remain open.

## Next action

Stage 02: scaffold the static frontend, lock dependencies, build locally and prepare (but do not run) an opt-in Pages deployment workflow. The proposed design is not a copy of the reference site.
