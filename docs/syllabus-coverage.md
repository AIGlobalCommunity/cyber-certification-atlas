# Syllabus coverage review

This review uses the 22 December 2026 catalog and method 0.4. The English report opens at `#/coverage` and the per-target list at `#/coverage?target=tcm-pnpt`. A separate offline build contains a static fallback table.

## Reading the results

The report compares 135 targets from 21 providers. For each target it considers 134 other credentials and 8,911 unordered pairs. The 18,090 directional single comparisons and 1,202,985 target–pair comparisons include zero matches and pairs where one member contributes no additional topic.

| Population | Targets | Single covers all mapped topics | Pair covers all mapped topics | Best pair improves on best single |
| --- | ---: | ---: | ---: | ---: |
| Entire catalog | 135 | 75 | 128 | 58 |
| CyberLAB targets | 24 | 3 | 24 | 21 |

A complete topic match can still miss a required test format, tool, level of difficulty or credential-specific knowledge. The number of topics is the denominator. A narrow outline with few topics can be particularly easy to match. Compare the source sections before acting on the results.

## Reviewing all 24 individual comparisons

Each row in the [section guide](../data/syllabi/crosswalks.json) identifies the edition, an Atlas summary of a source section and the relevant numbered CyberLAB objectives. Open either credential and follow **Compare sections** to inspect the evidence and links. The guide keeps the vendor section order in either direction. It does not participate in scoring or ranking.

| Target edition | CyberLAB program | Sections linked | Shared / target topics | Shared / CyberLAB topics |
| --- | --- | ---: | ---: | ---: |
| CompTIA Security+ SY0-801 | Fundamentals | 9 | 41/41 | 41/44 |
| Cisco CCST Cybersecurity 100-160 | Network Security | 11 | 27/27 | 27/31 |
| GIAC GICSP | OT Security Specialist | 10 | 12/12 | 12/27 |
| CompTIA CySA+ CS0-004 | SOC Analyst | 6 | 25/25 | 25/26 |
| GIAC GCIH | Incident Responder | 15 | 15/15 | 15/24 |
| GIAC GCLD | Cloud Security Analyst | 16 | 15/15 | 15/30 |
| GIAC GCFA | Digital Forensics Analyst | 10 | 5/5 | 5/9 |
| GIAC GCTI | Threat Intelligence Analyst | 9 | 3/3 | 3/13 |
| GIAC GDSA | Security Architect | 13 | 11/11 | 11/28 |
| ISC2 SSCP | Security Operations Specialist | 11 | 41/41 | 41/45 |
| ISACA CRISC | Risk & Resilience Specialist | 4 | 13/13 | 13/15 |
| ISACA CISA | Cybersecurity Auditor | 5 | 25/25 | 25/27 |
| ISC2 CSSLP | Application Security Specialist | 14 | 36/36 | 36/39 |
| Microsoft SC-300 | Identity & Access Specialist | 4 | 8/8 | 8/22 |
| CyberDefenders CCDL1 | Security Operations Foundations | 6 | 11/11 | 11/14 |
| CSA TAISE | AI Security Foundations | 10 | 14/14 | 14/20 |
| GIAC GCFE | Threat & Evidence Foundations | 10 | 3/3 | 3/8 |
| CSA CCZT | Secure Design Foundations | 4 | 3/3 | 3/20 |
| ISC2 CGRC | Cyber Risk Foundations | 10 | 19/19 | 19/21 |
| Qualys VMDR with TruRisk | Security Testing Foundations | 4 | 4/4 | 4/12 |
| GIAC GAIPS | LLM & RAG Application Security | 8 | 13/13 | 13/27 |
| IAPP AIGP | AI Governance & Risk | 4 | 6/6 | 6/22 |
| CompTIA SecAI+ CY0-001 | AI Security Architecture | 6 | 21/21 | 21/34 |
| HTB COAE | AI Red Teaming | 5 | 7/7 | 7/18 |

The last five programs contribute 27 source rows and 134 objective links. Qualys publishes a VMDR course agenda, so that comparison is limited to the four editorial groups derived from the course. Reviewing scan results does not demonstrate operating the scanner. GAIPS includes practical lab work. The four AIGP domains use a different structure from the CyberLAB case. The four SecAI+ domains are grouped into six rows. COAE requires practical offensive skills beyond reviewing recorded findings. These limits are visible in both directions.

The 24 comparisons contain 681 links to 556 distinct objectives. A link can serve more than one section. The remaining CyberLAB objectives are still part of the credential and do not enter a vendor section simply because both credentials cover the same topic.

Programs fifteen through nineteen add 40 rows and 113 links. The six CCDL1 domains include a scoped exercise collecting records from a simulated CSV log. Two of the ten TAISE modules supply context only. For GCFE the three shared topics were already present. The ten rows now show the specific evidence and the limits of the exercises. The four CCZT sections map to three distinct topics. CGRC includes seven domains and three references to ISC2 AI guidance without additional weight.

Programs ten through fourteen cover 38 source sections, including ten references to ISC2 AI guidance. SC-300 includes product-specific work and the CyberLAB identity exercises use configuration evidence. Neither the number of sections nor the presence of a topic determines assessment depth.

The 204 rows include 63 individually reviewed GIAC outcomes across programs five through nine. For those five guides, a scope note explains what the CyberLAB exercises evaluate. GCIH is a useful example. CyberLAB assesses defensive decisions using supplied evidence, and several GCIH outcomes also require hands-on actions. A match for an authentication topic alone cannot establish that the practical tasks are equivalent.

The other rows use the editorial groupings in the source register. A single section can include multiple issuer objectives, and one CyberLAB objective may support several sections. The figures describe the common topic vocabulary. They do not establish coverage of every subtask, a match in assessment depth, or mutual recognition. The guide must be reviewed again if the edition, sections or numbered objectives change.

## Evidence and limits

The [international register](../data/syllabi/international.json) and [CyberLAB register](../data/syllabi/cyberlab.json) record source links, editions where known, scope notes and editorial section summaries. The 25 supplementary links include examination documents and separate guidance. The 921 sections provide 2,053 distinct credential–topic associations across 73 [topic definitions](../data/stage-03/topics.json).

- For 115 entries the primary evidence is published exam objectives, required tasks or other exam requirements. These can vary in granularity. For 20 entries the report uses a public outline, course syllabus or a combination of course and exam material. These are flagged.
- Nineteen sections across 13 programs and three additional objectives in one CyberLAB program fall outside the common vocabulary. They remain visible and do not enter the topic denominator. Unconfirmed topics may be present in the exam even if the public material does not identify them.
- No exam weights or claims about a candidate’s actual proficiency enter this measure. The separate proposal for evidence-weighted depth review remains inactive. Shared tags, approved issuer URLs and valid identifiers cannot establish equivalence or issuer endorsement.
- Current credential and exam editions can change. Review the issuer materials before relying on any result. Broad guidance, including ISC2 guidance on AI, may refer to a topic at a significantly different level than a dedicated practical credential.

## Calculation

Let T be the distinct mapped topics of the target and A and B the corresponding sets of two different alternatives. Single coverage is 100 × |T ∩ A| / |T|. Pair coverage is 100 × |T ∩ (A ∪ B)| / |T|. The report uses counts for ranking and rounds only for display. Reverse direction changes the denominator. Repeated topics count once. Missing evidence is unconfirmed.

The [summary](../data/syllabi/results.json) records one example of a maximum and the number of tied scores. Ties prefer a unique contribution from both members, then fewer unrelated topics, more candidates sharing the target domain and alphabetical provider and label. Pair gain compares the two maxima. The separate suggestions in a profile require relatedness and a unique contribution from each member. The unfiltered report includes every valid combination.

For PNPT, PJPT shares 3/5 and PORP shares 2/5, including one shared topic. Their union covers 4/5. A written report does not establish a live debrief. See [PNPT](https://certifications.tcm-sec.com/pnpt/), [PJPT](https://certifications.tcm-sec.com/pjpt/) and [PORP](https://certifications.tcm-sec.com/porp/).

## Frameworks

The [reference examples](../data/syllabi/references.json) link each Atlas topic to one illustrative NICE statement and one ECSF role. These editorial associations never generate matches.

All 927 CyberLAB objectives carry publisher declarations covering 4,597 objective–NICE associations and 1,235 objective–ECSF associations. The 1,591 distinct NICE identifiers exist in the [2.2.0 data](https://csrc.nist.gov/csrc/media/Projects/cprt/documents/nice/v2-2-0_nf_components.json). Existence checks do not validate semantic fit. When every participant has declarations, the report separately measures overlap for Knowledge, Skills and Tasks by unique ID. An empty denominator displays a dash. The 12 [ECSF role profiles](https://digital-skills-jobs.europa.eu/en/learning-space/resources/european-cybersecurity-skills-framework-ecsf) provide work context. Sharing a role adds no points.

## Reproduction

Use Node 24 and a local Chromium executable. The last two commands check a local copy of the NIST data and write the offline review outside the deployment directory. No remote write is needed.

```sh
npm ci
npm run check
CHROMIUM_PATH=/path/to/chromium npm run test:browser
node scripts/verify-nice.mjs /path/to/v2-2-0_nf_components.json
node scripts/offline-preview.mjs ../Cyber-Certification-Atlas-Coverage.html
```

After an evidence change, run `node scripts/coverage.mjs` to refresh the summary and `node scripts/prices.mjs` if an issuer URL changes. Repeat the checks and review the snapshot counts above. An independent set-union test checks all individual scores, pair scores and unique contributions. Browser tests cover the source details, distinctions between the two measures, filtering, comparison mode, mobile layout and automated accessibility checks.

## Bilingual roadmap

The standalone [map](../public/roadmap.html) displays the same topic sets as the classic portal. Its separate editorial model (0.5) also compares mapped NICE knowledge, skills and tasks and ECSF roles. Empty denominators have no percentage. A certificate with no mapped task in the reference register provides no basis for comparing tasks.

The [review log](../data/syllabi/roadmap-assessments.json) records selected direct associations for twenty revised programs. Each entry contains an identifier, one or more numbered goals and the reason for the association. The map links those identifiers to the goals. These editorial links describe activities in the syllabus, including case-based decisions. They do not change CyberLAB issuer declarations, demonstrate practical execution or confer recognition. For instance, the cloud response exercise involves a documented scenario.

Use `node scripts/roadmap.mjs` to refresh the embedded data and `node scripts/roadmap.mjs --check` to verify it. The script reuses the map’s established topic and role associations. It stops for an ambiguous knowledge ID, unfamiliar job context or removed topic that needs review. The previous map’s overall single, overall pair and two budget choices were reproduced for all 135 credentials before updating the evidence. Price screening treats a foundational target according to the explicit tier field. Scores are directional. Published deployments must include the corresponding Academy pages for the numbered links to show the revised text.
