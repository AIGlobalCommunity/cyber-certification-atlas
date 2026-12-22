# Product requirements and competitive analysis
Version 0.1 · 2026-12-22 · Stage 01 proposal

## Product intent
Help learners, employers and educators understand what a certification assesses, compare credentials across providers and find realistic alternatives for a competency or job role. The Atlas is a free reference, not a credential issuer, hiring authority, accreditation service, pass predictor or examination marketplace. Its affiliation with CyberLAB Academy is visible throughout the site. No provider receives an undisclosed boost.

## Reference assessment
| Reference | Observed value | Atlas decision |
| --- | --- | --- |
| [Paul Jerimy Media, Security Certification Roadmap](https://pauljerimy.com/security-certification-roadmap/) | Broad overview by subject area and relative level with links to issuers. | Keep an at-a-glance, selectable roadmap; independently derive domains, placements, profile records and interactions. Do not copy its arrangement, assets, HTML, dataset or editorial judgments. |
| [CyberSeek, Career Pathway](https://www.cyberseek.org/pathway.html) | Links job roles, skills and certifications in an exploratory experience. | Provide a role explorer with direct references to versioned workforce frameworks, distinguish coverage from market demand. |
| [ISC2 certification directory](https://www.isc2.org/certifications) | Issuer-specific discovery and credential information. | Link to official issuer evidence; apply consistent metadata across issuers. |
| [GIAC certifications](https://www.giac.org/certifications) | Distinguishes different credential and assessment types. | Store exam modality and credential type separately from topic coverage. |

All reference pages above were inspected during planning. This is a functional assessment, not an exhaustive product or legal audit. No reference site's content is being replicated. Provider categories are independently classified; issuer labels are preserved.

## Actors and journeys
1. Learner exploring: Roadmap → filter Network Security → choose a credential → exam profile → alternatives → compare two in both directions → issuer information.
2. Professional with a target credential: search exact acronym or name → choose correct provider/version → alternative candidates ordered by evidence-backed target-scope coverage → inspect gaps, format, prerequisites and price region.
3. Career planner: choose a NICE work role or ECSF role → inspect role requirements → compare coverage → build a local plan; no account or employer recommendation implied.
4. Editorial reviewer: register source → version objective → map normalized competencies → review → approve public snapshot → recalculate comparisons → record revision and stale status.
5. Provider/visitor correction: submit a correction via a public GitHub issue with links to sources; do not solicit personal data or confidential exam material.

## Functional requirements and acceptance identifiers
| ID | Requirement | Acceptance |
| --- | --- | --- |
| FR-01 | Browse interactive roadmap by domain and five Atlas levels; multi-domain entries link to one profile. | 500+ fixture records round-trip without duplicate certification identities; unknown level is explicit. |
| FR-02 | Search (name, acronym, alias), multi-select provider/domain, level, format, lifecycle, evidence status and price currency. | Search has useful empty and loading states; filters compose and are shareable. |
| FR-03 | Certification profile with version, issuer, scope, mapped skills, dates, cost, prerequisites and official links. | Missing fields render Not verified rather than false or zero; outdated versions labeled. |
| FR-04 | Select any target and see comparable external and CyberLAB credentials, no provider bias. | Directional algorithm reproducible; evidence gates and exclusions documented. |
| FR-05 | Compare two versions side by side, including covered, partial, missing and unknown skills. | Reverse comparison changes denominator and labels; source links and confidence visible. |
| FR-06 | NICE and ECSF explorer, versioned role/statement views. | Show applicable IDs and sources; never call mapping endorsement. |
| FR-07 | Career Path Builder, gaps, progress and optional cost aggregates. | Local-only portfolio; user may clear/export it. No implied mandatory prerequisites. |
| FR-08 | Historical costs and exam/credential versions. | Display currency, jurisdiction, exact date, tax and voucher caveat; no FX amount without rate/source/date. |
| FR-09 | Evidence-driven intake, correction queue, change log and publishing. | Every released comparison traces to reviewed input versions; stale comparisons invalidated. |
| FR-10 | Public directory, free access, English interface and responsive keyboard-accessible design. | No sign-in, purchase, or secret in public build; mobile list mode and accessible comparison. |
| FR-11 | Content integrity for all 24 CyberLAB credentials. | Exact names and all 24 unique profiles, same standards for all providers; proposed taxonomy distinct from issuer tier. |
| FR-12 | Public methodology/disclosure and reproducible export. | Method version, thresholds, missingness and limitations always accessible; no issuer endorsement claim. |

## Taxonomy proposal (20 domains)
cybersecurity-foundations — Cybersecurity Foundations
network-security — Network Security
identity-access-management — Identity & Access Management
cloud-security — Cloud Security
security-operations — Security Operations
incident-response — Incident Response
digital-forensics — Digital Forensics
penetration-testing — Penetration Testing
vulnerability-management — Vulnerability Management
application-security — Application Security
devsecops — DevSecOps
ot-ics-security — OT / ICS Security
ai-security — AI Security
threat-intelligence — Threat Intelligence
threat-hunting — Threat Hunting
security-architecture — Security Architecture
governance-compliance — Governance & Compliance
cyber-risk-management — Cyber Risk Management
cybersecurity-audit — Cybersecurity Audit
data-security-privacy — Data Security & Privacy

A primary domain supports map placement; secondary domains support discovery. Editors can assign multiple domains with evidence. Topics such as cryptography, Linux, reverse engineering and malware analysis can be searchable competency tags without requiring a new primary domain. Revisit taxonomy after the first 100 profiles.

## Atlas difficulty rubric (not issuer price tiers)
L1 Foundational: conceptual knowledge and guided basic application.
L2 Associate: bounded routine tasks and standard procedures.
L3 Professional: independent execution and evidence interpretation.
L4 Advanced: multi-system decisions, complex cases and justified design.
L5 Expert: substantial ambiguous, strategic or specialist work under complex constraints.
Unrated: insufficient or inconsistent evidence. Assign by independently reviewed task complexity, depth, independence and assessment scope, not exam cost, marketing, number of questions or pass rate. Provider tier, experience requirements, test format and Atlas level are separate attributes.

## Targets (not achievements)
Phase 1: 24 CyberLAB + 100 external credentials, 20+ providers, 20 domains, 5 bands, 200+ normalized skills where justified. Growth: 300 external records then 500+; scale targets are not proof of quality. Public beta requires verified profiles and adequate comparison evidence; records without evidence may be listed but not scored. Coverage by domain and provider is measured, not padded for quotas.
