# Evidence-based directional certification comparisons
Draft methodology 0.1 · for validation before public use

## Principle
"Alternative" means documented similarity of assessed scope, not equivalence, accreditation, recognition by employers, exam substitution, mutual credit or equal difficulty. The provider is never a scoring input. The identical method will apply to CyberLAB, external issuers, and all versions. Do not compare titles or keywords alone.

## Evidence preparation
1. Identify precise credential, edition/exam code and dated issuer-provided objectives, assessment/format rules and prerequisites.
2. Normalize each assessed objective into an observable, vendor-neutral competency defined at an appropriate granularity. Preserve source evidence and original objective IDs; separate vendor-specific constraints. An objective may map to multiple competencies; merge duplicate outcomes. Editorial reviewers must inspect evidence and resolve ambiguities. A provider's broad marketing claims do not prove assessment.
3. Map each competency to the required depth: 1 = recognize/explain; 2 = apply/interpret in a bounded context; 3 = analyze/design/evaluate in a complex context. Record actual assessment evidence and modality independently; syllabus scope alone does not demonstrate hands-on assessment. Topic mention is not sufficient for depth.
4. Target weight w_i > 0. If verified issuer objective weights are available, allocate each objective's mass across validated competencies without duplication, sum and normalize. Otherwise weight **unique competencies** uniformly and state that assumption. Do not invent issuer weights. Explicitly mark critical requirements when supported by evidence and independently review them.
5. Reviewed mapping evidence must specify scope and depth. Distinguish confirmed partial alignment, confirmed gap (adequate evidence shows incompatibility or exclusion) and unknown (not enough information). Lack of documentation is unknown, not zero. Confirmed gap requires documented rationale, not merely a missing keyword. No target score until target scope has been fully reviewed and sufficient objectives identified.

## Directional coverage
For selecting target T and exploring candidate C, let each reviewed target competency have weight w_i and required depth t_i in {1,2,3}. Candidate depth d_i in {0,1,2,3} is recorded on the **same normalized context**, backed by evidence; temporary unknown is null.
- Known: contribution(s_i) = min(1, d_i/t_i). Explicit incompatible context or verified exclusion = 0. Unresolved contextual match = unknown, not partial by guessing. If candidate depth exceeds target, do not reward it above 1.
- Unknown: lower contribution 0, upper contribution 1. This is an uncertainty interval, *not* an assertion of a gap.
- L = 100 × sum(w_i × lower_i) / sum(w_i); U = 100 × sum(w_i × upper_i) / sum(w_i).
- Evidence completeness E = 100 × sum(weights for known candidate dispositions) / sum(weights for all target competencies). Empty/invalid target or invalid data → no result. If target scope isn't complete and approved → "Insufficient evidence".
- A point percentage is shown only when L = U and evidence is complete. Else show [L, U] and E with missingness rationale, or "Insufficient evidence" if evidence gate fails. Store full precision, round for display, never rank by rounded score. Score in reverse with C as denominator independently.

Example (synthetic only): target requires 3 competencies (weights 2,1,1; depths 2,2,1), candidate demonstrates depths 2,1,unknown. L = 62.5%, U = 87.5%, E = 75%. Not an eligible recommended alternative. If last depth known as 1, L = U = 87.5%, E = 100%. If last depth known as 0, L = U = 62.5%. With target A covering two equal-weight skills and B covering one of them, B covers 50% of A; A covers 100% of B, assuming confirmed gap and complete scope for both. Never average those two to advertise equivalence.

## Alternative policy (proposed thresholds, to calibrate in stage 12)
Eligibility: target/candidate active or actively offered with reviewed versions; target mapped and published; E >=90%; L >=75%; critical target requirements all known, none below full required depth for a **recommended** alternative; current/reliable source; no unresolved incompatible essential assessment modality. Distinguish related candidates with critical gaps from viable alternatives; missing fundamentals never disappear in a percentage. Require E >=90% to show/rank numeric results; use interval and uncertainty when incomplete. Rank eligible alternatives by L descending, then E descending, then deterministic provider/name/version order (not affiliation). Separate retired candidates and incomplete records.
- 90–100: Very high alignment
- 75–<90: High alignment
- 60–<75: Moderate alignment (related option; may require additional learning)
- 40–<60: Partial alignment
- <40: Limited alignment
Labels on eligible/ranked results use conservative L, accompanied by range if non-point. Scores of 60–<75 can be shown as related candidates with gaps, and lower scores in manual comparisons when evidence qualifies; neither is presented as a recommended alternative. Critical gap or incompatible practical assessment is prominent even for score >=90. When E below 90 or scope unverified, don't display percentages as a recommendation. Treat all cutoffs as proposed until calibration.

## Framework lenses, depth and modality
Show NICE TKS/role and ECSF profile/statement overlaps as separate metrics with exact framework release, denominator, evidence confidence and IDs. Apply the same directional rule over reviewed mapped items and deduplicate within a framework; report no percentage if target relevant items are not sufficiently complete. Role coverage uses selected role requirements as denominator, not total entire framework; coverage is a mapping estimate. Different frameworks use different item granularity and should not be equated.
Do not add direct skill overlap, NICE and ECSF together into a single weighted percentage: they can describe the same underlying evidence and double count. The earlier conceptual 40/20/15/15/10 composite is deferred until calibration with a defensible non-overlapping model; separate lenses are more interpretable by default. Display Atlas level gap, prerequisites, exam format (knowledge questions, scenario-based, lab, performance assessment, mixed, unknown) and evidence of practical modality as independent dimensions. User chooses criterion and may filter; don't encode price, brand, marketing or perceived prestige into competency coverage.

## Multi-credential paths
For a collection of candidates, take max reviewed candidate depth per competency where context matches, not a sum; unresolved coverage remains unknown when it could change the result. List missing competencies and cumulative same-currency/region exam prices only if compatible and all known; warn that certification sequences, renewals and prerequisite acceptance depend on issuers.

## Governance and calibration
Version algorithm, definitions, parameters and input snapshot. Recalculate affected comparisons on changes. Public explanation shows exact target, candidate, versions, snapshot date, method, eligibility, evidence and gaps. No invented percentages or numbers sourced from another roadmap. Review cross-provider pairs in blinded (provider-neutral) batches, audit near-threshold/critical gaps, sample low and high similarity, record inter-reviewer disagreements, calibrate thresholds against independently reviewed outcomes before release. Store human approval and reasons; corrections change version not historical results. Disclose CyberLAB affiliation and publish evaluation rules. This draft is not endorsed by NICE, ENISA or any other issuer.
