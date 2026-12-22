# Conceptual schema and data contract
Stage 01 proposal; actual SQL and access-control tests are Stage 04.

## Entities and relations
Use stable UUID primary keys and immutable slug aliases after publication; explicit FK relations and unique constraints. All facts and mappings are version-specific. Separate catalog identity from exam editions and assessment versions.

| Entity | Important fields and constraints |
| --- | --- |
| providers | id, slug unique, legal/display name, official_url, affiliation_disclosure |
| certifications | id, provider_id FK, slug, name, acronym nullable, credential_type (certification/microcredential/etc.), unique(provider_id, slug); aliases separately |
| certification_versions | id, certification_id FK, edition label, exam_code nullable, version date and expiry, lifecycle (planned/active/retired/unknown), issuer tier, Atlas difficulty nullable, evidence status, assessment modality, delivery mode, duration, validity and prerequisites nullable; unique certification/version key |
| domains | id, slug unique, English display name, order |
| certification_domains | version_id, domain_id, is_primary, rationale evidence; unique composite, at most one primary per version |
| exam_objectives | id, version_id, issuer objective identifier or stable normalized key, original locator, permissible English paraphrase, optional official objective weight, review state; unique(version_id, objective_key) |
| competencies | id, stable code, definition, action, scope/context, observable behavior, taxonomy revision, domain link; aliases but no duplicated concept IDs |
| objective_competency_mappings | objective_id, competency_id, assessment depth 1–3, evidence_id, reviewer decision, relevance; unique objective/competency/review revision |
| certification_competency_profiles | version_id, competency_id, target weight, assessment depth, critical flag, disposition (covered/partial/confirmed gap/unknown), evidence and mapping revision; unique version/competency/revision |
| frameworks | id, slug (nice/ecsf), publisher, official URL |
| framework_releases | id, framework_id, release label/date, adopted status, checksum, source_id |
| framework_items | id, release_id, item code, type role/task/knowledge/skill/competence, text or permissible paraphrase, parent (optional); unique release/item code/type |
| framework_relationships | from_item_id, to_item_id, type, evidence; constrained same-release unless explicit crosswalk |
| competency_framework_mappings | competency_id, framework_item_id, rationale, depth, review status, evidence_id; unique mapping revision |
| version_framework_profiles | version_id, release_id, item_id, mapped depth, source, review revision; derived with deduplication |
| prices | version_id, currency ISO 4217, region, amount numeric >=0, tax status, voucher/renewal/exam scope, date, evidence_id, valid_from/to; never infer missing price as free |
| evidence_sources | id, canonical https URL, source type, issuer, published/version date, retrieval date, section/page locator, evidence checksum where permissible, scope/reliability, rights status; no copied proprietary files in public repository |
| field_evidence | version_id, field name, evidence_id, disposition, verified_at; facts require provenance |
| review_decisions | actor internal reference, review status, reviewer, timestamp, reason, record ref/revision; never publicly export identity |
| comparison_methodologies | id, version unique, thresholds, parameters, definition and changelog |
| certification_comparisons | target_version_id, candidate_version_id, methodology_id, snapshot_id, lower_pct, upper_pct, evidence_completeness, component NICE/ECSF metrics nullable, modality/depth notes, status; unique directional version+method+snapshot; exclude self from candidate index |
| comparison_items | comparison_id, competency_id, target depth/weight, candidate state/depth, evidence refs, contribution and gaps |
| career_paths / career_path_steps | path_id, role item/release, ordering, requirements, candidate versions, evidence; recommendations not asserted prerequisites |
| snapshots | id, version, schema_version, generated_at, released_at, status, checksum, methodology/framework releases; immutable once approved |
| changes | record/revision, reason, old/new public summary, date, reviewer (internal), snapshot link |

Use relational normalized records in editorial store, then build read-optimized stable export files. Use PostgreSQL constraints for valid date order, no negative values, unique identities, valid depth/bounds 0–100, and no broken references. Use transactional snapshots: catalog, derived comparisons and versioned framework data are released together; any source change invalidates affected pairs until recomputed. No automatic mapping from name or vendor label.

## Public profile contract (illustrative, not a real certification)
```json
{
  "id": "example-v1",
  "providerId": "example-provider",
  "slug": "example-certificate",
  "name": "Example Certification",
  "acronym": null,
  "edition": null,
  "lifecycle": "unknown",
  "providerTier": null,
  "atlasLevel": null,
  "primaryDomain": "network-security",
  "domains": ["network-security"],
  "assessmentMethod": "unknown",
  "deliveryMode": "unknown",
  "price": null,
  "validityMonths": null,
  "prerequisites": null,
  "objectives": [],
  "evidenceState": "draft",
  "sourceRefs": [],
  "comparisonStatus": "not_mapped"
}
```
Unknown = null / explicit unknown, never zero or false. Dates use ISO 8601, money in original currency with minor units or exact decimal, no unqualified price comparison. Stable slugs and version aliases enable permanent references.

## CyberLAB intake
The [draft inventory](../../data/drafts/cyberlab-inventory.json) lists 24 exact credential titles and current issuer tier from the Academy's site-source snapshot reviewed on 2026-12-22, official profile and scope URL, stated syllabus objective counts and proposed primary domains. It is not a production feed. Live reachability was not independently verified. All 24 individual profile titles matched the issuer catalog; all have detailed material located, including Fundamentals via its linked program page. Three catalog summaries are stale relative to their detailed pages; do not carry the stale status into comparison logic. The objective counts are syllabus counts (not an exam-question count or a normalized competency count). Pricing, delivery modes and edition validity are absent until authoritative verification.

The initial catalog proposed tiers (8/10/6) are not the Atlas five difficulty levels. Stage 06 imports normalized English objectives, code identifiers, mappings and official sources only after quality, rights and consistency review. Stage 07–08 ingest third-party data from official sources, not another roadmap's dataset. Deduplicate credentials and versions before counting. Do not import private exam questions, candidate data, internal PDFs or credentials.
