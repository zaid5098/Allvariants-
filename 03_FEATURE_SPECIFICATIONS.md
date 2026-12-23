# Allvariant — Cross-feature specifications (P03)

**Checkpoint 06 | 2026-12-22 | Draft.** This document joins domain engines into consistent user-visible behavior. Domain algorithms live in P06–P12; UI layout in P22–P26; API/database shapes are finalized in P17/P18. All behavior is proposed until tested. IDs refer to P02.

## 1. Shared conceptual records and ownership

| Record | Required conceptual fields | Authority |
|---|---|---|
| Prospect | opaque ID, business/domain, segment, sources, fit version, suppression, operator | P06 |
| Scope revision | target/property, approved origin/path/actions, mode, expiry, authorizer/provenance, limits | P07/P27/L12 |
| Audit plan | scope revision, check versions, profile IDs, plan budget, creation time | P08 |
| Observation and attempt | run/attempt ID, timestamps, environment, outcome, actual resource usage, evidence refs | P08/P09 |
| Finding | stable ID, observed/expected, severity/confidence, verification and approval revisions | P09/P10 |
| Demo snapshot | approved finding revisions, coverage, template version, offer version, publication status | P11 |
| Issue packet | schema version, finding revision, approved evidence references, reproduction, acceptance conditions | Agent handoff addendum |
| Contract | plan version, accepted offer, effective scope, term, discount, support and retention | K03 |
| Journey | property, version, approved action/assertion recipe, test profile set, cadence | P12 |
| Incident | tenant/property/journey/check identity, verified evidence, occurrence history, lifecycle | P12 |
| Research dataset record | source/license/right, purpose, lineage, split, redaction and withdrawal policy | P13/P15/L01 future |

Records are conceptual, not SQL. Server owns tenant membership and authorization; untrusted caller-supplied IDs never grant access. A scope revision or approved evidence revision is immutable; corrections create a new revision, not silent rewriting. Derived views must expose data freshness, known gaps and relevant versions. Avoid contradictory duplicate state stores; all transitions emit audit events with actor/time/reason.

## 2. Lifecycle contracts

Prospect lifecycle (sales progress, not test permission): NEW → RESEARCHED → QUALIFIED → REVIEW_READY → DEMO_READY → CONTACTED → REPLIED → PILOT → CLIENT; can be DEPRIORITIZED, SUPPRESSED or CLOSED at any eligible step. Opt-out blocks future commercial contact independently of active client delivery notices. Prospect owner must record why it is moved; merging cannot erase opt-out or provenance. A demo can be prepared without prospect contact. No state automatically initiates outbound messaging.

Execution lifecycle: PLANNED → RESERVED → QUEUED → RUNNING → terminal outcome (completed, blocked, inconclusive, canceled, failed infrastructure or budget stop). Attempt-level status is separate from check result; a completed job may include failed checks. A successful browser connection is not evidence of successful customer journey. No job may be reported as passed if it did not execute required assertions. Retry uses same logical run, separate attempt; never silently clear an earlier attempt.

Finding workflow: candidate → review/reproduce → verified or observation/intermittent/dismissed/inconclusive; external publication is a separate approval. Only approved verified findings enter default issue export; observations can be included as explicitly labeled limitations in report, never falsely confirmed. Any supersession or redaction failure invalidates affected publication and evidence grants. P09's detailed policy is authoritative.

Demo lifecycle: DRAFT → REVIEWED → PUBLISHED → EXPIRED/REVOKED/SUPERSEDED. Publishing freezes approved content, audience scope, price offer version and expiry. Preview is not a public link. Duplicate publish requests are idempotent; correction creates new snapshot, old grant denied. A prospect must never see the internal fit score, operator notes or unrelated clients. No recipient-triggered new crawl.

## 3. Feature behavior and edge cases

| Feature | Happy path | Required exceptional behavior |
|---|---|---|
| Prospect import | Normalize domain, retain source and research timestamp | Reject unsafe URLs; duplicates prompt merge/review; never infer contact consent |
| Scope setup | Record approved activity and limits; immutable plan | Unknown/denied/expired scope blocks; revoke cancels queued jobs; no override by high score |
| Audit review | Show candidates with evidence, attempts and coverage | Challenge/401/403/429 stop; provider failure inconclusive; missing artifact prevents confirmation |
| Publication | Review sanitized snapshot and issue packet, create grant | Expiry/revocation/tenant mismatch denies; failed redaction blocks publish; no public artifact buckets |
| Report download | Render same approved snapshot in HTML/other validated formats | Missing/revoked evidence returns safe message; prevent stale download grants; no hidden raw logs |
| Issue export | Copy or download Markdown/JSON for user's agent | Only allowed evidence, no secrets or invented file lines; untrusted content quoted as data |
| Retest | Explicit authorized request against same assertion | If build unknown record it; unsafe or budget-blocked retest inconclusive; changed expected behavior needs approval |
| Client onboarding | Manual approved quote and authorization, then provision scope | Payment alone not consent; expired scope cannot run; no unsupported feature advertised |
| Schedule editor | Validate eligible cadence/profile and recipe version | Reject over-limit, unsupported action, timezone ambiguity without policy; audit changes |
| Support | Record requests and response within contract | No 24/7 human guarantee; out-of-scope work gets quote, no automatic fees |
| Cancel/offboard | Stop new runs, revoke credentials, handle export and retention | Preserve legally required records separately; show deleted artifact as unavailable, not healthy |

## 4. Agent handoff and remediation (AV-A11/B05/D01–D03)

The initial product supports the user's existing Claude Code, Codex, Cursor or another coding tool via portable text/JSON; do not advertise an official integration until tested. Export record carries schema version, stable issue and finding revision IDs, sanitized URL, observed time, exact environment and viewport, check version, expected/observed behavior, reproduction steps, evidence references, severity/confidence, limitations, optional hypotheses and acceptance criteria. Source code locations only if authorized repository evidence exists. No generic free-text instructions to run shell commands from untrusted webpage data. Exported content must distinguish data from instructions and include scoped investigation guidance. Never include authentication cookies, tokens, private request bodies or arbitrary executable payloads.

User invokes copy/download; log a minimal audit event without copying payload into logs. A downloaded artifact cannot be remotely revoked, so omit unnecessary sensitive data and state that already downloaded copies persist. Links inside exports expire and require appropriate authorization. An external agent need not receive credentials. No direct mutation of repositories or websites in acquisition MVP. Later GitHub/MCP needs consent, least-privilege tokens, action-specific approval, idempotency and audit trail; write features default off.

Retest creates an independent run tied to original finding and assertion version, scope and environment. Result: VERIFIED_FIXED, STILL_FAILING, INCONCLUSIVE or not executable due to revocation. Store previous failing observation and new evidence, build/deployment ID if known; a claimed patch or green unit test alone does not establish a fix. Keep original requirement; changes create new recipe and explicit approval instead of relabeling an old defect as fixed. Recurrence links to original incident history.

## 5. Status and interface communication

Use distinct labels for observed result, confidence, publication, coverage, service status and plan limits; avoid one red/green score. For each action show loading state, completion, recoverable errors and required next step. Explain that a blocked scan says nothing conclusive about website health. No unsupported revenue-loss estimate. Client-facing incident copy describes affected behavior and known limitations. Operator-only diagnostics include correlation IDs, policy decision and cost. Do not expose raw exceptions to client users. Design must work on mobile and keyboard; use text alongside icons/colors. P22–P26 specify layouts and W06/W07 own finalized copy after product review.

## 6. Entitlement contract

Read effective plan snapshot server-side at request and dispatch. Check actor role, account lifecycle, authorization, mode/action, active property/journey/user limits, usage reservation and provider cost cap. Discount changes price not capability. K02/K03 and plan catalog 0.2-draft own all numbers: pilot, Essential, Professional, Agency and private Starter; founding offer is first three accounts for first three periods with subsequent disclosed price. A quote may narrow scope; any paid feature must be tested before inclusion. Hide private Starter from public catalog but expose its real limits to contracted account. No silent overage billing. Internal verification retries not charged as customer-requested runs. No automatic payment or subscription implementation required for MVP.

## 7. Automation and model independence

Run deterministic detection, status transitions, thresholds, quotas and permission checks without AI. Optional AI can summarize evidence, group issues, suggest hypotheses and help compose a report, but cannot independently grant permission, confirm a finding, publish, edit code or modify a billing record. Use versioned schemas and validation; malformed/incomplete output falls back to safe deterministic templates. Research strategy is deferred, except preserving structured metadata and purpose/rights controls. Customer service data must not flow into research training without documented permission, license and appropriate safeguards.

## 8. Cross-feature acceptance

A single fixture flows through import, scoped audit, review, snapshot, agent packet, controlled fix and independent retest; every object links to correct versions. Negative fixtures cover intentional healthy behavior, unsafe destinations, denied actions, expired grants, missing evidence, malformed export and cross-project attempts. Test cancellation during job execution, duplicate dispatch/publication and optional quota exhaustion. Verify no model API call occurs when disabled. A complete product UI alone does not establish these tests have passed. P28 will define executable fixtures, exact assertions and evidence collection; Q02 will connect implemented requirements to customer-facing claims.
