# Cyber Certification Atlas

An English-language, vendor-neutral cybersecurity certification roadmap and evidence-based comparison project, developed by CyberLAB Academy.

**Stage 02 · Local portal preview** — [Setup and Pages configuration](docs/stage-02/README.md) · [Local test report](docs/stage-02/review.md)

Browse the 24 CyberLAB draft profiles, compare catalog facts, and save credentials in your browser. The preview uses the existing local snapshot. No account or database credentials are required.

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

No application has been deployed. No production database, Academy application or exam system is changed by this stage. No third-party cert data or proprietary roadmap artwork is copied. A draft inventory of issuer-publication metadata is not an authoritative live-price feed, competency mapping or claim of equivalence.

The proposed public URL, after deployment and configuration, is https://aiglobalcommunity.github.io/cyber-certification-atlas/. Release requires approval and completion of the applicable acceptance gates. License and brand/domain decisions remain open.

## Next stage

Stage 03 covers the visual system, reusable components and a broader responsive design review.
