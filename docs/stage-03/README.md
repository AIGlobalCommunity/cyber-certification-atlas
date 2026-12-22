# Stage 03 · International catalog and competency comparison

[USD price guide and issuer links](prices.md) · [Test report](review.md) · [Scoring specification](../stage-01/methodology.md)

The 22 December 2026 snapshot covers 111 international entries from 20 issuers and 24 CyberLAB Academy credentials. Three Qualys entries are free product certification courses. The portal uses local JSON and hash routes. The roadmap groups by security domain and USD fee. Select CyberLAB to see its own tiers. Price bands convey cost alone.

## Method 0.2

The catalog maps 683 selected topic occurrences to 69 distinct skills. Each profile links to the issuer and any separate syllabus. Tags summarize selected public topics. They are editorial judgments and are incomplete. A missing tag remains unconfirmed.

For target T and candidate C, count distinct shared topics against the size of T. Show the topics unique to each side separately. Reversing the direction changes the denominator. CyberLAB Fundamentals and CompTIA Security+ share controls, cryptography and vulnerability assessment among six selected topics each.

Discovery requires at least one shared topic within the same domain or three across domains. Sort by shared count, then issuer, label and slug. The drawer shows three options and the full profile lists every match. Manual comparison accepts any two different entries. Cost and provider reputation do not affect overlap.

## Assessment depth

Before approving a recommendation, record current exam editions, objective identifiers, evidence, assessment format and context. Split each published objective weight across its unique skills and aggregate without double counting. Use equal skill weights if official weights are unavailable. A second reviewer must verify the mapping and identify essential requirements.

Depth 1 means explain, 2 means apply and 3 means analyze or design. Divide evidenced candidate depth by required depth and cap at one per skill. A verified exclusion contributes zero. Unknown evidence contributes an interval from zero to one. Compute weighted lower and upper means and the fraction of weight with known findings.

The experimental calculation in src/alignment.ts requires approved target scope. Numeric display requires current editions, independent review and at least 90% known weight. A recommendation also requires at least 75% lower-bound coverage, full critical coverage and compatible assessment format. These proposed thresholds need calibration. No real pair has been approved. The interface shows topic counts only. No formal substitution or employer recognition is implied.

## Price maintenance

Use the issuer's standard listed fee or the specified package. Preserve regional terms, discounts, extra fees and prerequisites in the notes. Thirteen CyberLAB prices come from program pages and eleven use the general tariff pending confirmation. The fixed NBP rates and source are in src/catalog.ts. Update the snapshot date, rates and source notes together after reviewing all issuers. Run `node scripts/prices.mjs` to regenerate the guide. The test suite checks it for drift.
