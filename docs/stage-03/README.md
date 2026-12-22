# Stage 03 · International catalog and competency comparison

[USD price guide and issuer links](prices.md) · [Test report](review.md) · [Scoring specification](../stage-01/methodology.md)

The 22 December 2026 snapshot covers 111 international entries from 20 issuers and 24 CyberLAB Academy credentials. Three Qualys entries are free product certification courses. The portal uses local JSON and hash routes. The roadmap groups by security domain and USD fee. Select CyberLAB to see its own tiers. Price bands convey cost alone.

## Method 0.3

The catalog maps 683 selected topic occurrences to 69 distinct skills. Each profile links to the issuer and any separate syllabus. Tags summarize selected public topics. They are editorial judgments and are incomplete. A missing tag remains unconfirmed.

For target T and candidate C, count distinct shared topics against the size of T. Show the topics unique to each side separately. Reversing the direction changes the denominator. The [section review](../syllabus-coverage.md) traces the Security+ SY0-801 comparison to CyberLAB Fundamentals. The intersection contains 41 distinct topics, out of 41 mapped for Security+ and 44 mapped for Fundamentals.

Single-certificate discovery requires at least one shared topic within the same domain or three across domains. Sort by shared count, then issuer, label and slug. The drawer shows three options and the full profile lists every match. Manual comparison accepts any two different entries. Cost and provider reputation do not affect overlap.

## One target and two alternatives

The pair covers the union of the two selected topic sets. Count each target topic once, even if both alternatives list it. The table shows topics found only in the first, only in the second, in both and in neither. Additional topics are outside the target list. Distinguish identical sets from inclusion in either direction and partial overlap. A dash means unconfirmed.

PNPT lists four selected topics. PJPT contributes two unique ones, PORP contributes one and both include reporting. The two sides have the same four selected topics. That observation does not establish equivalence of exam content, format or difficulty.

For automatic suggestions, each alternative must contribute at least one unique target topic and match at least two target topics, or one in the same domain. The default order maximizes distinct target topics, then favors pairs with no additional topics, more same-domain credentials, fewer additional topics and a more even split of unique contributions. Break ties alphabetically by provider, label and slug.

- **Closest fit** shows the highest coverage group in the default order.
- **Lowest cost** sorts that group by total displayed fees. Rounding applies to each credential before summing. The total is illustrative because regions and bundle terms vary.
- **Within target** shows eligible pairs with no additional topics, where available.
- **One vs two** lets readers compare any three distinct credentials, even when automatic suggestions are unavailable or one alternative adds nothing.

## Assessment depth

Before approving a recommendation, record current exam editions, objective identifiers, evidence, assessment format and context. Split each published objective weight across its unique skills and aggregate without double counting. Use equal skill weights if official weights are unavailable. A second reviewer must verify the mapping and identify essential requirements.

Depth 1 means explain, 2 means apply and 3 means analyze or design. Divide evidenced candidate depth by required depth and cap at one per skill. A verified exclusion contributes zero. Unknown evidence contributes an interval from zero to one. Compute weighted lower and upper means and the fraction of weight with known findings.

The experimental calculation in src/alignment.ts requires approved target scope. Numeric display requires current editions, independent review and at least 90% known weight. A recommendation also requires at least 75% lower-bound coverage, full critical coverage and compatible assessment format. These proposed thresholds need calibration. No real pair has been approved. The interface shows topic counts only. No formal substitution or employer recognition is implied.

## Price maintenance

Use the issuer's standard listed fee or the specified package. Preserve regional terms, discounts, extra fees and prerequisites in the notes. Thirteen CyberLAB prices come from program pages and eleven use the general tariff pending confirmation. CyberLAB prices round to the nearest whole USD while retaining the source amount in PLN. Other converted fees round to cents. The fixed NBP rates and source are in src/catalog.ts. Update the snapshot date, rates and source notes together after reviewing all issuers. Run `node scripts/prices.mjs` to regenerate the guide. The test suite checks it for drift.
