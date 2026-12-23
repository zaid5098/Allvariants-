# Allvariant — Evidence and verification (P09)

**Checkpoint 05 | 2026-12-22 | Draft.** Evidence is the product's credibility layer. P08 emits observations; this specification determines whether an issue deserves a prospect-facing claim. P10 prioritizes, P11 publishes. P27 governs security/retention. No real customer or prospect evidence has been collected.

## 1. Evidence model

A finding is a specific observed mismatch between expected and actual behavior under recorded conditions, not an arbitrary score, an AI inference or an allegation of financial damage. Separate observation (what happened), interpretation (what it may mean), diagnosis (root cause, if independently established), and action (what someone should investigate). The default for diagnosis is unknown. A screenshot is supporting evidence, not standalone proof of causation or prevalence.

Types: response metadata, sanitized redirect chain, visible DOM assertion, screenshot, selected console/error event, selected failed network event, timing series, reproduction recipe, approved baseline diff, reviewer note. Collect only the minimum needed. Playwright supports assertion retry and trace inspection (E36/E37), but a trace can contain secrets and user data. Traces remain restricted internal artifacts by default; do not expose raw archives to prospects or third-party viewers.

## 2. Required finding and evidence contracts

```
EvidenceItem { evidence_id, property_id, scope_id, audit_id,
  attempt_id, type, captured_at, sanitized_page_ref, profile_id,
  runner_version, content_sha256, content_size, media_type,
  internal_storage_ref, visibility, redaction_state,
  redaction_version?, derived_from?, retention_expires_at }
Finding { finding_id, property_id, check_key, check_version,
  signature_version, observed_location, affected_profile_ids[],
  expected_behavior, observed_behavior, preconditions[],
  reproduction_steps[], attempt_refs[], evidence_refs[],
  verification_state, confidence_band, failure_class,
  limitations[], first_observed_at, last_observed_at,
  reviewer_id?, reviewed_at?, review_reason?, revision }
PublicationEvidence { approved_artifact_id, finding_id, revision,
  redacted_storage_ref, caption, safe_source_url, approved_at,
  reviewer_id, expires_at }
```

P17/P18 finalize types. Capture browser engine/version, viewport width/height, emulation, locale/timezone, runner region if known, throttling settings, timestamp and relevant consent/blocked-resource conditions. Do not pretend exact geographic/device coverage when unknown. Stable signature groups same property/check/normalized affected location/observed symptom/profile group; not based on severity, screenshot hash alone or AI narrative. Review dedupe when one root cause is only hypothesized. Keep instance-level page references for affected links; counts represent sampled scope.

## 3. Verification workflow

1. Candidate creation: P08 mismatch or REVIEW signal linked to actual attempt. Missing evidence is incomplete, not a publishable failure.
2. Triage: classify likely site, instrumentation, access, provider, policy, expected behavior or unknown. Reject irrelevant noise. Check whether request was blocked by our controls, whether test intended behavior is supported, and whether a fresh context changes the result.
3. Reproduction: for material candidates, seek a second independent observation with same eligible scope and profile, separate clean context where relevant, and exact expected condition. P07/P08 share the budget; operator approves one repeat if available. Never bypass denial or repeat mutations automatically. If budget cannot support repeat, keep candidate or request new explicitly scoped authorization. Preserve pass/fail sequence.
4. Corroborate: combine behavioral assertion with directly relevant visual, response or event evidence. Example: visible broken image plus image load state and relevant response. For navigation, the displayed link and actual permitted destination response are corroborating evidence. Two identical log messages alone do not establish user impact.
5. Human review: inspect safe evidence, verify scope, expectation, relevance, redaction, labels and root-cause limits. Confirm, mark intermittent/observation, dismiss or hold. Reviewer may request new safe run; cannot edit raw data, invent proof or override permission. Review reason mandatory.
6. Publication: freeze approved finding revision and redacted evidence; P10 severity and claims evaluated on that revision. Changed claim or evidence requires new review. Revocation, corrected findings or expiration invalidate dependent demos/reports.

## 4. Confidence and state rubric

| Verification state | Meaning | Default public treatment |
|---|---|---|
| candidate | Single or incomplete mismatch | Internal only |
| confirmed | Repeated direct observed mismatch, clear expectation, corroborating evidence, reviewer approval | Publish as scoped finding |
| intermittent | Inconsistent pass/fail under comparable conditions, reviewed evidence | Publish only as labeled intermittent observation if useful; never confirmed persistent defect |
| observation | Real signal, incomplete behavioral or business consequence | Optional separately labeled review item |
| dismissed | Expected behavior, duplicate, tool issue or unsupported inference | Internal only |
| superseded | Corrected or replaced evidence/revision | History only, no active demo claim |

Confidence HIGH: direct corroborated reproducibility and reviewed conditions; MEDIUM: credible evidence but incomplete repetition or variable behavior; LOW: ambiguous signal or incomplete environment; UNKNOWN: unavailable. Confirmed requires HIGH under current policy. Confidence is ordinal, not a calibrated probability. Healthy check remains separate PASS scoped to executed assertion. Blocked and inconclusive are coverage outcomes, not defects. Human review does not manufacture confidence. A reliable screenshot of an intermittent issue supports that observation but not persistent failure.

## 5. False-positive controls

| Signal | Common trap | Required response |
|---|---|---|
| 403/429/challenge | Automation not welcome or limited | BLOCKED; no retries or accusation |
| 404 | Intentional route or discontinued offer | Verify visible link context and current eligible destination |
| JS error | Third-party library or harmless exception | Keep observation unless visible effect established |
| Broken image | Lazy loading, responsive source or placeholder | Verify visible image, expected load, relevant response |
| Mobile overflow | Carousel or intentionally scrolling region | Verify clipped important content in screenshot |
| No results | Correct empty search result | Establish expected fixture/authorized known data |
| Screenshot diff | Date, rotating banner, cookie or font change | Baseline/mask only with authorized context; review actual impact |
| Slow page | Runner congestion, network region or cache | Record lab conditions; repeat only within scope; no absolute user claim |
| Tracking missing | Our analytics interception or consent | Inconclusive; no conversion-tracking failure claim |
| Pass on retry | Flakiness | Preserve original attempt and classify intermittent or provider issue |

Also check A/B variants, location, login state, device emulation, browser support, stock and intentional maintenance. Never elevate an error because it makes a better sales pitch. No invented impact or screenshot editing that changes meaning. Cropping/annotation for readability allowed only as derived evidence, with original retained under restricted access and transformations recorded. A human can dismiss high noise; dismissal reasons feed later fixture improvements, not automated model training on confidential data.

## 6. Capture and storage rules

Screenshots: capture relevant viewport plus minimal contextual frame, not indiscriminate full pages. Mask private data, tokens, names, addresses, email, account numbers, chats, order details and sensitive UI. Do not capture authenticated customer data in first release. Reject publication if redaction cannot be assured. Browser console: collect allowlisted event types, bounded length, remove query tokens, headers, cookies, personal data and arbitrary HTML; truncate with explicit marker. Network: method/status/redacted route/type/timing, not request/response bodies or auth headers by default. Raw traces: disabled for initial public prospects unless a reviewed diagnostic need; restricted storage, short TTL; never shared externally. Evidence hashes record integrity of stored bytes, not proof that site behavior occurred or capture is authentic. Immutable metadata with reviewer revisions; write temp then atomic commit; incomplete artifact upload cannot be approved.

Store raw and published derivatives in separate access classes. Use tenant/property authorization on every read; no public object bucket, no predictable URLs. Retention proposal: unpublished prospect raw artifacts 7 days, approved redacted prospect artifacts 14 days or demo expiry, whichever earlier unless a documented legitimate purpose permits an explicit extension; customer artifacts per K02 plus contract; local development fixture artifacts can follow repo policy if synthetic. Delete derived copies, revoke demo links, purge caches and log deletion status; backups have separate documented retention and restore procedures. Legal/data policy remains pending and may require stricter rules. No raw screenshots or logs sent to external LLMs by default.

## 7. Review console and evidence presentation

Reviewer sees property, authorized scope, attempts side-by-side, expected/observed, raw restricted preview, redacted preview, confidence, duplicate suggestions and coverage. Actions: confirm, downgrade to observation, mark intermittent, dismiss, request scoped repeat, redact, approve publication, revoke/correct. Each action records actor, time, reason, previous revision. Default external finding card: short plain-language title, timestamp/profile, affected public location, expected vs actual, screenshot or response evidence, reproducible safe steps, possible impact, suggested next action, limitations. A developer can understand exactly what to reproduce without access to internal logs. Avoid disclosing third-party private information, unsafe links or nonpublic paths.

## 8. Acceptance and release gates

- Fixture positive and negative cases cover P08 table, including challenge, intentional carousel, lazy images and irrelevant console errors. No false-confirmed findings on known healthy/expected-behavior fixture cases.
- Repeat preserves all attempts; no repeated request beyond shared budget; no retry for denied scope, rate limit or prohibited writes. A single failure cannot become confirmed just because AI summarizes it.
- Artifact integrity checked before publication; redaction tests include query tokens, secrets, personal details, hidden metadata and screenshot content. Any failed redaction blocks publication.
- Cross-tenant direct access, expired links, deleted evidence and superseded revisions denied. Correction invalidates published snapshots with clear neutral message.
- Review record required for confirmed externally visible claim, revision matches evidence, no simulated data mislabeled as actual. Audit with no confirmed findings can still produce honest coverage summary.

Provisional QA targets for P28: 100% required provenance fields on approved findings, zero forbidden disclosures in fixtures, zero false-positive confirmed findings in controlled healthy fixtures, 100% reviewed external confirmed findings. Recall/precision and runtime benchmarks to be measured rather than promised; report fixture size and representativeness. No accuracy statistics exist yet.
