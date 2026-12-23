# Allvariant — Recurring monitoring engine (P12)

**Checkpoint 06 | 2026-12-22 | Draft engineering specification.** No scheduler, workers or monitoring service is running. Read P08/P09/P10, P02/P03, agent handoff addendum, K02/K03 and draft plan catalog. P16–P21 choose concrete persistence, runtime and providers; P27/P28/P29/P30 must verify safety, reliability and operations. This engine is for authorized contracted delivery, never unsolicited recurring prospect scanning.

## 1. Purpose and boundaries

Execute approved critical user journeys on agreed cadence, preserve observation history, confirm material failures, notify appropriate users, support independent post-fix retest and maintain evidence. Automated execution can run outside human support hours; human verification and support follow agreed service window. Do not advertise 24/7 human triage, guaranteed uptime or full coverage. The monitored profile is a synthetic browser environment, not necessarily a physical mobile device or real-user analytics. No general security probing, actual payment or production edits by default.

## 2. Domain contracts (conceptual, not final database schema)

- `MonitorScope`: tenant/property IDs, allowed origins/paths/actions, environment, source of authorization, expiration, revocation revision, permitted test data and approved credential reference. Scope comes from reviewed agreement; no consent inferred from invoice.
- `JourneyVersion`: stable journey ID, version, ordered approved steps and assertions, profile IDs, prerequisites, cleanup/side effect policy, timeout, expected evidence and approval record. Changes create new version; never silently weaken an assertion after a failure.
- `ScheduleVersion`: journey version, service timezone (IANA), cadence, effective interval, enabled state, occurrence policy and next planned UTC instant. Account plan and scope version bound at dispatch.
- `Occurrence`: unique key, intended UTC instant, local calendar slot, schedule/version/profile, state, enqueue deadline, skip/degrade reason. At most one logical scheduled run per occurrence/profile.
- `Run`: source (scheduled, customer_requested, deployment_triggered, verification/retest), tenant/property/journey/profile, scope/contract versions, reservation ID, attempts, resource usage, result, correlation ID, build/deploy ID if known. `Attempt` has lease, fence token, worker identity, heartbeat, timestamps, outcome and artifact refs.
- `Incident`: stable ID, fingerprint version, tenant/property/journey/assertion/profile cohort, opened/last observed times, verified evidence refs, severity, state, owner, notification events, retest and resolution history. Separate raw failure events from approved incident.
- `Delivery`: destination config, permitted recipients, event version/idempotency key, queued/sent/failed/dead-letter state, attempts and redacted payload reference. Never log or email credentials or raw sensitive traces.

All keys are tenant-scoped, immutable revisions traceable. Worker identity only accesses job-specific data and isolated credentials. Execution and notification authorization checked server-side independently of frontend. API/database contracts to follow.

## 3. Plan limits and workload

K02/K03/catalog 0.2-draft own actual proposed commercial numbers; this table is derived for planning and must not become a second hardcoded runtime catalog. One invocation of one journey on one profile = one run. Two viewport profiles per plan unless explicitly configured within approved contract. Example 30-day scheduled volume excludes verification retries and optional requested runs.

| Plan | Properties | Journeys total | Cycles/day | Nominal scheduled runs | Extra requested runs/term |
|---|---:|---:|---:|---:|---:|
| Starter (private) | 1 | 2 | 2 | 240 | 0 |
| Essential | 1 | 3 | 4 | 720 | 100 |
| Professional | 2 | 6 | 6 | 2160 | 300 |
| Agency | 5 | 15 | 4 | 3600 | 500 |

Pilot uses one property/three journeys/two profiles and two cycles/day (84 nominal scheduled runs) for its agreed seven-day activation; no customer extra allowance or automatic renewal. Validate actual journey lengths and concurrency before quoting. Discounts do not affect entitlements. Requested and deployment-triggered runs share allowance; operator verification/provider retries count internal spend, not optional allowance. Scheduled service not silently halted at optional cap. Internal safety caps may pause any execution, with visible degraded coverage. No auto-overage charges. Billing periods follow agreed term, not necessarily calendar month.

## 4. Scheduler and queue behavior

Use a persistent scheduler and durable job state, not in-memory timers as sole truth. Compute next occurrence from versioned schedule, IANA timezone and approved local cadence. Proposed default evenly spaced local slots across day; store UTC instant plus local occurrence identity. On spring-forward missing slot mark skipped with reason rather than compressing; on fall-back ambiguous slot choose first valid instant and deduplicate by local slot/profile. P28 must test DST, clock drift and month length. Schedule changes apply prospectively; existing historical records unchanged. Never schedule beyond scope/contract expiry.

Scheduler transaction inserts unique occurrence and reserves eligible resource capacity atomically; outbox/queue handoff may be at least once, logical run deduplicated by stable key. Proposed dispatch grace: lesser of 30 minutes and half normal slot interval, configurable after benchmark. A missed/late occurrence outside grace is explicitly marked; do not replay every missed job after outage. Stagger deterministic offsets within approved window to avoid bursts; per-origin concurrency/rate limits and global caps take precedence. If no eligible capacity, record delayed or missed/degraded state and notify as agreed. Scope revoke cancels queued work; recheck active contract, scope, mode, recipe version, plan and safety at dispatch and before each action. Abort running work where safe, execute approved cleanup if still authorized; report incomplete cleanup for human handling.

## 5. Runner, isolation and retries

Use P08 check and evidence contracts; authorized journey recipes specify action classes and assertions, not arbitrary customer code or free-form LLM browser instructions. Validate target and all redirects/resources at isolated network boundary; no access to internal networks or unrelated accounts. Use fresh isolated context per logical journey/profile, scoped test credentials and short-lived secret access. Use dedicated test account/data and cleanup where side effects approved. Real payment, sending real customer messages or destructive operations outside initial service. Stop on challenge, policy denial, 401/403/429; no bypass. Respect agreed target rate. Time, bytes, request, storage and cost limits apply to entire run including cleanup and retries; propose explicit per-recipe budget based on measured fixture run, bounded by provider/global caps. Do not silently reuse prospect shared five-navigation budget for longer authorized recipes; define narrower or larger authorized envelope through P27/P28 before execution.

Worker claims lease atomically with monotonic fence token; heartbeats renew within hard wall-clock budget. Stale worker cannot commit final outcome or duplicate artifact/notification. Lost lease treated as infrastructure-unknown; retry only if action is safe/idempotent, scope active and budget permits. At-most-once external side effects cannot be assumed merely from queue idempotency. If side effect uncertain, stop automatic retry and require review/cleanup. Proposed maximum one automatic retry for eligible transient infrastructure failures, jittered backoff and no retry on denied/rate-limited/unsafe/expired cases. P09 verification is distinct from infrastructure retry; repeat approved candidate only if sufficient scope and budget. Keep both attempts. Do not hide flaky or intermittent failures.

## 6. Result taxonomy and coverage

Execution outcomes and assertions are separate. Record PASS only if required steps and assertions complete under approved environment. A reproducible failed assertion is candidate failure, not automatic confirmed incident. BLOCKED (permission, bot, policy), INCONCLUSIVE (provider/timeout, incomplete evidence), SKIPPED (scope/plan/schedule), CANCELED, MISSED (scheduler outage or deadline) and INFRA_ERROR remain visible. A partly executed run may contain valid observations and missing coverage. Coverage dashboard displays last successful observation time, current degraded status, scheduled vs completed valid observations and reasons for gaps. Use explicit denominator (expected occurrences within active scope) and show counts, rather than folding missing results into pass rate. Avoid calling synthetic success uptime or overall website health. Baselines versioned by journey/profile/build; reset explicitly on approved expected changes.

## 7. Incident lifecycle and deduplication

A material candidate enters P09 review; repeat/corroboration and human approval required for verified external claim. Suggested fingerprint: tenant + property + stable journey/check/assertion key + normalized affected route + failure class + profile cohort; do not include volatile error strings or secrets. Compare only compatible recipe/baseline versions; ambiguous grouping requires review. Keep occurrence-level evidence, aggregate counts and earliest/latest dates. Avoid incident spam: create new incident only for novel verified fingerprint or recurrence policy; append subsequent observations to active incident. Separate independently verified desktop/mobile failures if materially different. Suppression reason and expiry recorded; suppression affects notification, never hides actual coverage or defects from review.

Lifecycle: CANDIDATE → NEEDS_REVIEW → OPEN_VERIFIED → ACKNOWLEDGED/INVESTIGATING → FIX_REPORTED → RETEST_PENDING → VERIFIED_FIXED or STILL_FAILING or INCONCLUSIVE. Dismissed/false positive and approved expectation change are distinct outcomes, with rationale and correction of published evidence as needed. A new verified recurrence after resolution reopens or creates linked incident; history retained. No automatic closure just because next run passes once. Proposed recovery requires independent successful retest on original assertion and review; recurring flake stays flagged. P09/P10 own verification/confidence and severity.

## 8. Coding-agent handoff and retest

Expose approved portable issue packet through client portal/report; initial copy/download works with customer-selected agents without external integration. Include observed environment, reproducible expected/actual, versioned check, evidence refs and acceptance criteria. Possible cause is hypothesis, not confirmed source location. User reports fix and optionally deployment ID; operator approves retest within scope/budget. Record prior finding revision, assertion version and build context, execute independently rather than trusting agent output. VERIFIED_FIXED only when required assertions pass with adequate evidence; STILL_FAILING or INCONCLUSIVE otherwise. If expectation legitimately changes, version recipe and link change approval; don't erase original failure. Later GitHub/MCP/API requests use same authorized run contract, feature gate, idempotency and least privilege. No autonomous repository write/deploy in initial service.

## 9. Notifications and weekly reports

Use durable notification outbox; authorized recipient/project check at delivery, not just queueing. Verified incident open, material severity change, approved resolution and recurrence are customer notification triggers; provider failures and candidate findings route to operator unless contracted degraded-coverage notice. Deduplicate by incident event + channel + recipient/config version; retry transient delivery errors with bounded backoff and dead-letter/review. Never retry invalid address or revoked recipient indefinitely. Redacted alert includes short title, affected authorized property, observed time, status, next action and secure link; no raw traces, tokens or confidential payloads. No public webhooks initially unless approved and tested; later deployment trigger signatures and replay protection required.

Weekly digest uses frozen approved snapshot, timezone and window; counts expected/completed/pass/fail/blocked/missed/inconclusive, known coverage gaps, verified incidents and fix status, next actions and contract scope. Distinguish observed synthetic timings from real user outcomes. White-label only within entitled agency project; verify recipient access and template branding. Internal labor/cost report separate. Reports and alerts use actual recorded data, not AI-generated invented metrics. Email provider outages do not erase report or incident; portal remains authoritative where available. Human review targets follow actual support windows, not an unearned SLA.

## 10. Operations and economics

Record per run browser seconds, network/bytes, storage, provider charges if known, model calls if optional, attempts and operator review/maintenance minutes. Usage reservation is atomic; reconcile actual usage and stranded reservations after recovery. Internal retries do not debit requested-run allowance; initiated optional run counted once under K03. No automatic extra charge. Global budget alarms and tenant fair scheduling; disable problematic recipe or pause account with reason/notification rather than draining budget. No fixed provider chosen here. P21 must measure duration, concurrency, cost, artifact retention and compatibility before pricing delivery promises. P29 defines health checks, queue lag, stuck leases, provider outage, notification backlog, expiry and backup/restore alarms. P30 defines runbook, credential rotation, failure escalation, offboarding and test cleanup. Preserve no-training default and rights-aware retention; customer traces not automatically research data.

## 11. Acceptance cases (future implementation)

| Case | Expected outcome |
|---|---|
| Duplicate scheduler tick/queue delivery | One logical occurrence and reservation; no double debit or external action |
| DST skip/repeat, month transition | Stable local slot policy, recorded skipped occurrence, no duplicate, term correct |
| Worker crash/stale lease | Only valid fence commits; uncertain side effect needs review; bounded safe retry |
| Scope revoked or pilot expired mid-queue | No new execution; running work stopped safely; explicit status |
| Rate limit/blocked target | Stop, no bypass/retry storm; coverage degraded, not site defect |
| Fixture failure + repeated observation | Candidate then verified review; dedup incident, evidence preserved |
| Healthy, partial, provider failure | Accurate distinct statuses; no false green/false confirmed defect |
| Fix reported and deployed fixture | Original assertion fails before fix; independent retest passes after; blocked retest not resolved |
| Recipe modified to weaken assertion | Requires explicit approval/version; original defect not silently closed |
| Optional run limit reached | Deny additional requests, normal scheduled coverage unaffected if safe |
| Internal spend cap or provider outage | Degraded state, operator notification, no replay flood on recovery |
| Cross-project report/alert | Denied including artifact links and direct API; no recipient leakage |
| Duplicate notification event | Idempotent delivery record, bounded retries and visible failed state |
| Offboarding and retention | Stop future jobs, revoke credentials/grants, export/delete according to approved policy |

Run controlled fixture and fault tests before any recurring customer promise. Establish measured schedule accuracy, execution durations, alert latency, review time and cost; no numeric reliability guarantee until verified and contracted. P28/P29 own precise thresholds and test implementation. No code, deployment or external monitoring performed by this document.
