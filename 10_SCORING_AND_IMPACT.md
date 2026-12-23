# Allvariant — Scoring, severity and business-impact intelligence (P10)

**Checkpoint 05 | 2026-12-22 | Draft scoring policy v0.1.** Builds on B04/P06 commercial fit and P08/P09 evidence. A score is a transparent prioritization heuristic, not a probability of conversion, dollar loss, compliance certification or overall website grade. No model API required. Never use score as authorization.

## 1. Independent decision dimensions

1. Commercial fit (B04/P06): recurring need 25%, commercial capacity 20%, decision-maker accessibility 15%, demo feasibility 20%, service compatibility 15%, buying signal 5%; ratings 0–4 with evidence/unknown status. Preserve that owner specification; don't reweight it here.
2. Authorization: categorical gate (approved for specific mode/scope, hold, denied, expired). Independent of every score.
3. Technical severity: effect on the particular observed workflow, not how rich a prospect is.
4. Verification/confidence: P09 states and ordinal bands; cannot be increased by business relevance.
5. Business relevance: relationship between observed issue and known business workflow, with explicitly supported hypotheses.
6. Outreach readiness: source eligibility, suppression, approved evidence, share safety, accurate copy and human approval. A business may be qualified but not suitable to contact.

Do not collapse these dimensions into a single universal health number. Internal ranking can use transparent bands and tie-breakers. The client view focuses on findings and coverage, not the prospect's commercial qualification score.

## 2. Technical severity rubric

| Band | Definition | Examples in scope |
|---|---|---|
| S1 Critical | Confirmed inability to complete an agreed essential journey for the observed context; no known alternative within that tested context | Authorized test account cannot complete defined critical onboarding; configured checkout navigation repeatedly fails |
| S2 High | Confirmed major impairment of a key user task on a sampled surface/profile; workaround unknown or inconvenient | Primary visible sales CTA leads to reproducible 404; essential navigation clipped on sampled mobile viewport |
| S3 Medium | Confirmed localized degradation with partial functionality or a known workaround | Visible product image unavailable; nonprimary content route broken |
| S4 Low | Confirmed minor issue with limited demonstrated functional effect | Localized visual defect without blocked task |
| O Observation | Useful signal without confirmed functional impairment | Lab timing variation, incidental runtime error, unverified accessibility signal |

S1 for acquisition public-only mode requires exceptionally clear direct evidence of a critical public task within scope and explicit human review; don't infer checkout/payment/signup failure from a broken link or form render. Usually S2/S3 suffices. Never assert site-wide outage from a single sampled route. Where evidence is incomplete, use O or provisional severity internally, not a public high-priority incident. If a customer has its own severity contract, map via explicit versioned policy (P12), preserving original observations. Security/accessibility legal claims are outside initial scope.

Factors for reviewer: workflow centrality (essential/supporting/incidental/unknown), observed effect (blocked/degraded/minor/unknown), observed scope (specific page/profile, multiple sampled pages, unknown), alternative path (verified/unknown), confidence and recurrence. Severity is rule-driven and reviewer-adjustable with reason; not multiplied by a made-up number of users. Unknowns must not silently turn into severe issues. A repeated issue across multiple pages may be one grouped finding, not multiple independent losses.

## 3. Business relevance rubric

Determine whether the affected observed surface relates to a real business objective. Use source-linked public product/business information or authorized client documentation. Assign 0–4 ordinal rating:

- 0: no demonstrated commercial relevance or not applicable.
- 1: peripheral experience or content quality.
- 2: supporting task relevant to customer experience.
- 3: visible conversion-adjacent or important product task with clear evidence of relationship.
- 4: agreed or directly demonstrated essential workflow for the business, with explicit source/owner evidence.

Unknown stays unknown, not 0 or 4. Record relevance reason, business profile, source refs, verified vs inferred, impacted journey, alternatives and limitations. A SaaS pricing link may be relevant to trial discovery; a store's missing product image may affect evaluation; an agency's recurring issue across an approved portfolio may increase QA workload. Do not assert decreased conversions, canceled sales, lost customers or hours saved without actual measurements. Never infer revenue, ad budget or purchasing power from website design.

## 4. Prioritization algorithm

For reviewed findings, sort by severity (S1 before S2 etc.), then business relevance (known high first; unknown explicitly grouped), then evidence freshness, then stable finding ID. Intermittent and observation cards use separate sections. Confirmed finding count is not a performance metric to maximize. Severity override requires actor, reason and revision. If two findings describe one symptom, group via P09 signature and show occurrences rather than inflate totals.

For prospects, apply hard gates first: eligible public source, no suppression, reviewed commercial outreach rules, approved inspection scope, no unresolved sensitive data, no direct competitor exclusion if applicable. Maintain three queues: research candidates (fit unknown), audit-ready (policy approved), outreach-ready (demo and claims approved). B04 commercial fit can rank candidates within the appropriate queue; verified material findings and demo freshness are tie-breakers only after safety gates. A high fit score with missing permission is a hold. A low finding count never changes permission. Unknown fit attributes retain evidence coverage rather than penalizing or rewarding automatically; show lower/upper bounds and known weighted coverage alongside score. Use P06 fit_v0 thresholds (A: lower >= 70 and known weight >= 80; B: lower >= 50 and known weight >= 65; otherwise research/hold); preserve all separate gates. Use B04 thresholds, not a separate invented conversion model.

## 5. Coverage metrics, not site health theater

Report sample-specific counts: public pages visited, viewport profiles actually executed, applicable planned checks, PASS, confirmed finding count, unverified FAIL, REVIEW, BLOCKED, INCONCLUSIVE, NOT_RUN. Use one denominator per metric and explain it. Suggested `conclusive_execution_rate = (PASS + FAIL) / applicable_planned_checks` where FAIL is a conclusive check result even if awaiting finding review; exclude inapplicable checks from denominator, show omitted applicable items. Also show `verified_findings` separately after deduplication, not a percentage of all tests. Zero denominator -> not available. No overall 0–100 website score, no score comparison across unrelated profiles or different coverage. Recurring reliability metrics later require a stable configured journey population and treatment of infrastructure failure (P12).

Example synthetic: 12 applicable checks planned; 7 PASS, 2 FAIL, 1 REVIEW, 1 BLOCKED, 1 NOT_RUN. Conclusive execution rate 9/12 = 75%; if two FAIL share a single reviewed confirmed finding, report one confirmed finding, not two. This does not imply the website is 75% healthy. Use neutral coverage state, avoid alarms for ordinary limitations.

## 6. Financial impact — strict claim boundaries

Default output: qualitative observed consequence and conditional business implication. Example: “The public pricing link returned 404 in two sampled desktop browser attempts. Visitors using this link may have difficulty reaching pricing. Other routes, visitor counts and conversion impact were not measured.” Suggested next step: confirm current route, correct link and add a monitored assertion. Never claim a dollar amount from a screenshot, industry-average conversion rate or fabricated traffic.

A later authorized business-impact model may accept actual client-supplied inputs with dates, definitions and provenance: affected sessions, measured failure fraction under representative conditions, conversion rate for comparable unaffected traffic, contribution per conversion. A scenario model `affected sessions × assumed incremental conversion reduction × contribution per conversion` requires explicit assumptions, ranges and units. It is not proof of lost revenue or recovered sales; avoid combining overlapping incidents. Do not use this calculator in unsolicited demos. Any claimed actual impact needs a defensible attribution method, client approval and measurement design. A “potential” label alone does not make unsupported dollar claims acceptable.

## 7. Claim contract and examples

```
ImpactAssessment { finding_id, finding_revision, scoring_version,
  severity, provisional, severity_reason, confidence_band,
  relevance_rating?, relevance_state, relevance_reason,
  business_profile, journey_ref?, source_evidence_ids[],
  observed_effect, conditional_implication, suggested_action,
  unsupported_claims_excluded[], limitations[], reviewer_id?, approved_at? }
```

Synthetic examples (not prospect findings):

| Observation | Assessment | Safe explanation |
|---|---|---|
| Repeat 404 on main pricing link | S2 if reviewed; relevance 3 | Visitors following that sampled link may not reach pricing |
| Visible missing product image | S3 if reviewed; relevance 2 | Product evaluation may be harder on sampled page |
| One checkout timeout after blocked third-party request | Inconclusive; relevance unknown | Checkout outcome could not be established |
| Slow synthetic navigation on one run | Observation | Lab measurement under stated conditions; more data needed |
| Authorized onboarding assertion fails twice | S1/S2 according to agreed workflow | Designated test account could not complete specified step |

## 8. Acceptance and calibration

Test score determinism, stable tie order, unknown handling, all permission states, zero denominators, grouping/deduplication and no financial claims by default. Confidence cannot be overridden by fit; observation never promoted automatically to confirmed. Review examples across SaaS, agencies, commerce and lead-gen. Calibrate severity with labeled fixtures and reviewer disagreement; record precision/recall with denominator and sample source. Tune thresholds from observed outreach and delivery outcomes without optimizing for inflated defects. Store scoring version and old/new results; no silent reinterpretation of published reports. Keep commercial scoring internal and avoid using personal sensitive attributes.

No live scoring, paid demand or financial outcome validated. The goal is to help customers prioritize actual work, not frighten them into buying.
