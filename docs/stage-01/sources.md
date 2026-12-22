# Sources and editorial policy
Planning source review: 22 December 2026. Dates refer to review, not endorsement.

| ID | Source | Use |
| --- | --- | --- |
| R01 | https://pauljerimy.com/security-certification-roadmap/ | Functional reference only; no layout, code or data reuse. No reuse permission established. |
| R02 | https://www.cyberseek.org/pathway.html | Role/skill exploration reference. |
| R03 | https://www.isc2.org/certifications | Official issuer starting point; each specific exam needs edition-specific evidence. |
| R04 | https://www.giac.org/certifications | Official issuer taxonomy; each specific exam requires objectives. |
| R05 | https://thegenesisera.com/certyfikaty/ | CyberLAB public-facing catalog source snapshot reviewed from issuer site source; live web request did not succeed. |
| R06 | https://www.nist.gov/itl/applied-cybersecurity/nice/nice-framework-resource-center/nice-framework-current-versions | NICE release index; use official machine-readable components. |
| R07 | https://www.nist.gov/news-events/news/2026/04/nice-releases-nice-framework-components-v220 | NICE components v2.2.0 announcement. |
| R08 | https://www.nist.gov/news-events/news/2026/12/proposed-nice-framework-components-v230-updates-open-public-comment | Proposed v2.3.0 changes; draft not adopted. |
| R09 | https://www.enisa.europa.eu/topics/skills-and-competences/skills-development/european-cybersecurity-skills-framework-ecsf | ECSF role profiles and user manual (12 profiles in published reference). |
| R10 | https://docs.github.com/en/pages/getting-started-with-github-pages/creating-a-github-pages-site | Static hosting setup. |
| R11 | https://docs.github.com/en/pages/getting-started-with-github-pages/github-pages-limits | Hosting and acceptable use boundaries. |
| R12 | https://vite.dev/guide/static-deploy.html | Base URL and Pages deployment workflow. |
| R13 | https://supabase.com/docs/guides/api/securing-your-api | Data API grants and RLS. |
| R14 | https://supabase.com/changelog.md | Platform and CLI changes; consulted before schema design. |
| R15 | https://supabase.com/changelog/45329-breaking-change-tables-not-exposed-to-data-and-graphql-api-automatically | New table exposure defaults. |
| R16 | https://supabase.com/changelog/supabase-cli-v3 | CLI local/hosted targeting differences. |

NICE 2.2.0 is the planned baseline as of this review, pending exact artifact checksum/version metadata and validation during framework intake. v2.3.0 was proposed for public comment, not adopted for scoring. ECSF baseline is published role profiles; version/release and identifiers (including locally stable IDs for statements without official IDs) must be pinned in Stage 11. Never mix releases silently.

## Editorial intake and source requirements
- Discover external credentials in official issuer directories (start with ISC2, GIAC, CompTIA, ISACA, OffSec, Security Blue Team, Cisco, Microsoft, AWS, Google Cloud, CREST, EC-Council, and other relevant providers). Treat the list as intake targets, not verified profile claims. Confirm official current availability and precise version/exam code for each; search failed for one CompTIA page and it is not counted as reviewed.
- For each claim capture official URL and exact section/page, issuer publication/version date when supplied, retrieval and verification dates, evidence description, revision, review status, rights and checksum when permissible. Prefer issuer exam objectives and assessment policies, then issuer fact sheets; independent summaries may assist discovery but not replace verified objective evidence. Never use leaked questions, copyrighted exam dumps, unsupported marketing claims or competitor dataset copying.
- Store only permissible paraphrases, identifiers, factual metadata and links in published data. Seek authorization or check licenses before copying full source text/assets. Source language retained in internal references; public paraphrases are English. No trademark/logo misuse.
- Compare on exact exam versions. Review time-sensitive issuer facts (pricing, delivery, availability) at least every 90 days and after release notices; scope and mapping every 180 days or on edition change, whichever comes first. Mark stale rather than claim accuracy. Treat timing as proposed operational SLA, no automated schedule in Stage 01.
- If source disappears or contradicts another issuer source, mark unresolved, do not fabricate. Do not imply CyberLAB or any third party is officially equivalent, endorsed or recognized by NIST, ENISA or another provider.
- Publish methodology, date, evidence coverage, corrections process, ownership/affiliation and conflicts; correction and audit decisions apply uniformly. Keep sensitive editorial notes and original private source access outside public repo.
