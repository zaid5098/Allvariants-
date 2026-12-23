# Allvariant — Customer Intelligence (B04)

**Version:** 1.0 | **Date:** 2026-12-22 | **Status:** ICP and qualification hypotheses; no prospect list or audit results yet

This file defines who is worth contacting and what to learn about them. P06 defines implementation of discovery, enrichment and source adapters; P10 defines technical issue severity and impact. Do not confuse account fit, bug severity, authorization and buying intent. Source IDs refer to the archive ledger listed as missing in the context index. See B02 and B03 for rationale.

## 1. Ideal customer profiles

| Profile | Strong observable signals | Buyer / champion | Common disqualifiers |
|---|---|---|---|
| Independent web/software agency | US presence; published development or maintenance offerings; active portfolio and ongoing work; accessible team | Founder or technical director / lead developer, PM | QA already comprehensive; no authority to test client's property; project-only work with no repeat need |
| B2B SaaS or AI web startup | Paid product; public release notes/docs; customer-facing workflows; recent changes; clear engineering owner | Founder, CTO or head of engineering / engineering lead | Pre-product hobby project; private flows impossible to assess; regulated data requirements beyond our maturity |
| Established ecommerce brand | Active catalog, multiple landing pages or storefront changes; observable professional support; reachable operator | Owner, ecommerce director / developer or agency | Low activity; existing adequate monitoring; prohibited automation or high-friction consent |
| Lead-generation website (opportunistic) | Paid services, booking or inquiry path, frequent updates, identifiable owner | Owner, operations/marketing manager / site maintainer | Simple brochure site, low recurring need, no authorization for form testing |

Initial size ranges are deliberately nonbinding. A small team with meaningful recurring obligations can be a better fit than a larger company with procurement barriers. Revenue, traffic, employee counts and ad spend must not be fabricated or assumed from visual polish. Prefer an accessible decision-maker and clear evidence of ongoing responsibility. Enterprise and regulated workflows are deferred until actual capabilities and agreements support them.

## 2. Buyer psychology and buying triggers

Agency: cares about client trust, margin on maintenance contracts, fewer embarrassing releases and keeping ownership of the client relationship. May fear an external QA vendor exposing client issues or selling directly to the client. Offer discreet reporting and agreed channels; do not claim endorsement.

SaaS: cares about developer throughput, correctness of customer workflows, deployment confidence and minimizing tool maintenance. Will scrutinize technical evidence, existing test coverage, permissions and privacy. Public landing/docs checks are not proof that authenticated product behavior fails. Offer a bounded authorized pilot with agreed expected results.

Commerce: cares about visitors reaching products and purchase steps, operational interruptions and coordination with developers. Will ask about actual losses and quick fixes. Show observed behavior, not hypothetical dollars as actual damages. Clarify testing ends at authorized boundary.

Observable triggers: published redesign/replatforming, release or product launch, added maintenance offering, migration, increased release frequency, public hiring for QA or engineering, new catalog/feature pages, or openly reported reliability issue. Record source, date and relevance. A job posting is not an instruction to scrape personal contacts or proof of outsourcing intent. Avoid exploiting a fresh outage as sales pressure. Do not contact an account about an issue already corrected without updating the observation.

## 3. Candidate discovery sources

- Agency cohorts: Clutch US web development listings (E18), commerce-specific Clutch listings (E19), official Shopify Partner Directory (E17), then company service/portfolio pages.
- SaaS/AI cohort: YC public directory (E20), company product pages, docs, public changelogs and company-owned professional contact channels. Public launch listings and release posts may seed manual research after terms review.
- Commerce cohort: brand's own storefront and about/contact pages; publicly documented agency case studies as lead seeds. A case study is not a test authorization or current client relationship proof.
- Use company-owned sources to confirm identity, URL, geography and buyer role. Prefer professional business channels; do not guess private emails, buy scraped personal lists or bypass access controls. Any directory automation needs source-specific permission and usage review (Q03). Manual import is the default when uncertain.

## 4. Account record and evidence contract

Each candidate has a stable account ID, canonical company name and domain, segment, geography with source, public business contact route with source, relevant pages, observable signals with timestamps, estimated fit and confidence, current relationship state, authorization state and approved targets. Optional buyer role/name only when legitimately public and relevant to outreach. Missing fields remain unknown, not generated by AI. Retain source URLs and dates, not unnecessary copies of personal data. Distinguish direct account from agency portfolio property. Avoid duplicate outreach to same account and respect suppression records across campaigns.

Proposed workflow: candidate → identity verified → fit reviewed → target eligibility verified → limited audit eligible → evidence reviewed → demo approved → outreach eligible → contacted → replied → pilot scoped → paid → recurring / closed. Alternative exits: duplicate, no fit, permission blocked, no useful evidence, suppressed, no response, decline. Status changes are auditable. A failed audit is not evidence of a broken site if blocked or inconclusive. No state transition grants new testing permissions automatically.

## 5. Qualification model (proposed v0)

First apply hard gates. Reject or hold if identity unclear, prohibited testing or contact route, suppression applies, target authority absent for planned actions, unsupported service need, inaccessible protected data, conflict of interest, or inability to deliver. Business fit is not a security approval. A high score never overrides permission or privacy. For initial prospect-mode checks require the specific low-impact read-only scope to be eligible; authenticated, state-changing and recurring flows need separate authorization.

After gates, assign evidence-backed account fit factors on a 0–4 scale (0 = explicitly poor, 1 = weak, 2 = plausible, 3 = strong, 4 = strong and specific). Unknown is null, not zero or a favorable guess. Each assessed factor requires a source or operator note. Use these weights as starting heuristics:

| Factor | Weight | Example of 4 |
|---|---:|---|
| Recurring operational need | 25 | Published ongoing care/release responsibility, multiple critical workflows |
| Commercial capacity | 20 | Published paid offering/maintenance contracts and credible operating business; not inferred exact budget |
| Reachable buyer | 15 | Identifiable role with legitimate professional business contact path |
| Demo feasibility | 20 | Relevant public pages and clearly eligible checks, without protected data |
| Service fit | 15 | Workflows align with defined service, likely reusable configuration |
| Timing signal | 5 | Relevant recent launch/change supported by dated source |

For each known factor multiply weight by rating/4 and sum; also report total known weight. Example: ratings 4, null, 3, 4, 3, 2 give earned points 25+11.25+20+11.25+2.5=70; known weight 80; possible range 70–90/100. Do not normalize the known factors to 87.5 and present that as certain. Initial prioritization: lower bound >=70 and known weight >=80 may be Tier A; lower bound >=50 and known weight >=65 may be Tier B; other accounts research/hold. Thresholds are proposed, not learned. Review cohort bias and missing data. No auto-send. A false positive in company fit is not a defect classification.

Separate **evidence readiness** after audit: confirmed reproducible material finding, observation needing review, healthy within tested scope, blocked/inconclusive. Record confidence and authorized scope. P09–P10 define finding verification and severity; no universal sales score should turn a cosmetic anomaly into a high-value defect. Prioritize high-fit accounts with meaningful verified findings and a buyer-relevant reason to contact. A high-severity finding on a low-fit account does not obligate outreach. A healthy high-fit site can still justify a carefully labeled coverage demo if useful.

## 6. Example records (fictional, not sales leads)

| Example | Fit interpretation | Next step |
|---|---|---|
| Atlas Web Studio, agency, public maintenance packages and portfolio | Strong recurring need; buyer identifiable; target permission needs review | Confirm appropriate public scope; offer discreet evidence preview; no client contact bypass |
| Harbor API, SaaS, paid product and frequent releases | Strong recurring need; public docs; in-app access absent | Review permitted docs/navigation; propose authorized test-account pilot |
| Ridge Commerce, active storefront but unclear operator | Good public demo feasibility; buyer and budget unknown | Research company ownership; avoid sending report to guessed contacts |
| Hobby portfolio with broken image | Technically observable; no commercial need | Exclude as paid prospect |

## 7. Acquisition learning loop

Suggested first research cohort: ten per primary segment (30 candidates total). This is a small experiment, not a quota or a required send count. Qualify, then choose eligible high-fit targets, and only execute checks within allowed scope. Record manual minutes per candidate, source success, eligible audit rate, verified finding usefulness, report review effort, contacted account denominator, replies, calls, payments and subsequent workload. Compare within cohorts using the same rules. Collect objections and reasons for disqualification; update weights based on real outcomes rather than arbitrary scores. Keep a cap on free audit effort; stop additional work when it cannot reasonably improve the decision.

## 8. Handoff to implementation and commercial documents

P06 must define source policy, data contracts, deduplication, evidence timestamps, manual review, search budgets and import/export; P07 website profiles and bounded discovery; P08–P10 detection, verification and technical severity; P11 private demo generation; B06 lawful outreach and sales operations. P27 defines target network isolation, authorization, redaction and retention. Pricing and entitlements are separate from prospect scoring. No real company scored, contacted or audited in this batch. No claims about the founder's actual buyer access or existing clients.
