# Allvariant — Reliability and observability (P29)

**Checkpoint 10 | 2026-12-22 | Proposed engineering specification, not measured performance or SLA.** P12 owns monitoring semantics, P17 persistence, P18 API, P21 budgets, P27 security, P28 verification and P30 operational response. This document covers reliability of Allvariant itself, distinct from reliability of a customer's website. E66–E67 support the telemetry approach.

## 1. Principles and operating model

A successful HTTP response from Allvariant does not prove a scheduled customer test ran. A successful browser launch does not prove the customer journey passed. Preserve independent state for control plane, scheduler, runner, evidence storage, verification, notification delivery and the target journey. Existing approved reports remain readable during runner failure, subject to current access and revocation checks. If authorization storage is unavailable, fail closed rather than serving cached private content. A missing observation is unknown, not a pass or a site incident. No 24/7 human on-call promise; automation can operate outside agreed founder service hours.

Start with structured logs, durable job history, small aggregate metrics and an operator health page. Adopt OpenTelemetry-compatible correlation and metric naming; a collector or paid monitoring vendor is not required for R1. Add an independent synthetic health check and independent alert channel for hosted R3/R4, so a dead control plane cannot report itself healthy. Independent check targets our own endpoints or controlled fixtures only, not prospects.

## 2. Failure domains and invariants

| Domain | Expected failure | Safe behavior / invariant |
|---|---|---|
| Control API | process restart, DB unavailable | Return typed retryable service error; no write on uncertain authority; reconcile idempotency on recovery |
| Scheduler | duplicate tick, delayed clock, outage | Unique occurrence per P12; mark late/missed honestly; no unbounded catch-up |
| Job transport | duplicate, delayed, lost message | DB state authoritative; outbox reconciler republishes eligible jobs only; consumer dedupes |
| Runner | launch crash, lost lease, browser leak | Terminate isolated process, expire lease, fence stale results; safe retry only within policy |
| Target | HTTP failure, challenge, DNS failure | Use P08/P09 taxonomy; challenge/policy stop never becomes confirmed defect by itself |
| Artifact store | upload timeout, digest mismatch | Stage then verify manifest; do not publish incomplete revision; GC unreferenced staging objects |
| Identity/policy | scope revoke, token expired | Revalidate before dispatch/action/read; abort as safely possible; no offline authorization fallback |
| Notification | provider down, uncertain acceptance | Durable outbox and delivery state; bounded retry; reconcile unknown delivery, no indiscriminate resend |
| Budget | quota exhausted, price drift | Deny new reservations; preserve authorized reads; show degraded coverage and cost uncertainty |
| AI | invalid schema, provider unavailable | Optional AI circuit off; deterministic baseline continues; never authorizes a job |

Use a monotonic clock for elapsed times, UTC for durable events, IANA zones for schedule display. Check clock offset before claims and heartbeat comparisons; DB-side authoritative time where available. Worker fence and policy revision accompany result commit; artifacts staged by attempt and published only under current valid fence. External action idempotency is separate from database idempotency. If uncertain whether an authorized write-like action occurred, stop automatic retry, flag cleanup/manual review. Never infer exactly-once external side effects.

## 3. Telemetry contract

Emit structured JSON events validated against a versioned allowlist; default deny arbitrary provider error bodies. Envelope: `schemaVersion`, `eventId`, `atUtc`, `level`, `eventName`, `service`, `environment`, `releaseId`, `correlationId`, optional `traceId`, `spanId`, pseudonymous scoped job/attempt identifiers, normalized `reasonCode`, `durationMs`, `policyVersion` and safe resource counts. Audit records separately retain authorized actor, action, target entity ID, before/after revision references and decision reason. Logs are not authoritative usage records, and log sampling must not remove security audit events. No sensitive raw URL query strings, authorization headers, cookies, secret values, DOM bodies, payment payloads, emails, raw screenshots or model prompts in telemetry. Never use arbitrary target text as a log format string or metric label. Redact before export, test canaries, restrict viewer access and document retention. Tenant identifiers in restricted logs are permissible only for legitimate troubleshooting and subject to data policy; aggregate metrics must not carry per-tenant, run, URL or user cardinality. Never send operational logs to an external processor without approval.

| Event family | Examples / mandatory dimensions |
|---|---|
| API | request.completed, request.rejected; route template, status class, reason, elapsed |
| Policy | scope.denied, egress.denied, scope.revoked; normalized policy rule, mode, decision revision |
| Jobs | occurrence.created/missed, job.claimed, lease.expired, attempt.finished; source, state, duration, retry classification |
| Evidence | artifact.staged, manifest.committed, redaction.failed, demo.revoked; size class, verification outcome |
| Incidents | candidate.created, incident.approved, retest.finished; assertion family, result classification |
| Cost | reservation.created/released, usage.reconciled, budget.denied; resource kind, cost estimate version, units |
| Delivery | outbox.queued, delivery.accepted/unknown/failed; channel, attempt count, reason |
| Operations | deployment.changed, backup.completed, restore.verified, kill_switch.changed; release and actor refs |

Trace flow request or schedule tick → reservation → outbox → attempt → verification → report or notification. Across asynchronous boundaries propagate correlation IDs and safe trace links, not customer data. R1 can use local JSON and DB event history; R4 optionally exports aggregates using an OpenTelemetry adapter. Telemetry exporter failure cannot block a healthy fixture pipeline or hide required audit records; bounded buffers, dropped-log counter, no disk exhaustion. If required audit write fails, block sensitive mutation.

## 4. Service indicators and proposed alert thresholds

These are provisional internal operating triggers, not commitments. Tune against actual p95 durations, approved cadence and founder capacity. Counts and denominator are always shown; no percentages from empty windows.

| Indicator | Measurement | Initial trigger / action |
|---|---|---|
| Scheduler freshness | age of last successful durable tick | 2 missed expected ticks → warning; 3 → degraded, investigate |
| Runner heartbeat | last valid heartbeat / configured lease | lease expiry → fence immediately; if no healthy runner for 2 expected intervals → pause new dispatch |
| Queue pressure | oldest eligible job age, eligible count | alert at half P12 dispatch grace; mark missed at deadline, no replay storm |
| API errors | unexpected 5xx / eligible requests | 3 unexpected 5xx in 5 min or >5% with >=20 requests → investigate; separate expected 4xx |
| Coverage | valid completed observations / expected occurrences | any contracted missed occurrence recorded; repeated gaps in 2 successive cycles escalate |
| Infra failures | infra_error attempts / attempted runs | 3 consecutive infrastructure failures per provider or >=20% over >=10 attempts → circuit pause |
| Verification backlog | candidate age / review window | alert approaching applicable support window; no auto-confirmation to clear queue |
| Evidence integrity | digest/redaction mismatch | any mismatch → quarantine, block affected publishing |
| Notification backlog | oldest approved unsent notification | 15 min provisional warning; contractual support window remains separate |
| Budget | settled + reserved / approved cap | 50% informational, 80% warning, 100% deny additional work; expose coverage impact |
| Backup freshness | age of most recent verified backup record | >24h at R4 → warning; failed backup/restore review before further risky change |
| Security | credible unauthorized access/secret exposure | immediate containment when detected; P27/P30 incident path; no ordinary retry |

Distinguish alert priority from customer's defect severity. Alert events dedupe on (environment, component, rule, stable affected scope); store opened, last seen, count, acknowledgment, suppression expiry, resolution reason. Send first state change and periodic summary, not every retry. Escalate when repeated or when threshold advances. An independent health probe checks liveness and readiness separately; readiness requires the dependencies needed for that endpoint, not every optional provider. Health endpoints disclose no secrets or tenant detail.

Coverage example: 24 expected occurrences, 20 valid observations (18 pass, 2 observed assertion failures), 2 blocked, 1 missed, 1 infrastructure-inconclusive. Valid coverage = 20/24; pass among valid = 18/20. Neither is website uptime nor confirmed defect count. Candidate failures still require verification. Track schedule eligibility, intentional scope changes and explicit skips, never silently adjust denominator after failure. Preserve counts by profile and time window. Report p50/p95 queue delay, execution duration and verification latency only with sample counts; retain failed durations separately. Customer time-to-acknowledge measured against agreed support hours, not system alert delivery time.

## 5. Retry, circuit and recovery policy

P12 proposes maximum one automatic retry for eligible transient infrastructure failure. P08 shared public budget still applies to all discovery/check/repeat attempts; no retry if exhausted, scope revoked, target denied, challenged or rate limited. Jittered backoff bounded by hard job deadline; no retry of uncertain side effects. Distinguish verification reproduction from transient retry. Per-provider circuit CLOSED/OPEN/HALF_OPEN with operator-visible reason, configurable cooldown (initial proposal 5 min), single controlled health probe after cooldown. Reopen on failure. External dispatch stays disabled if safety capability unproven; health success alone does not certify network isolation. Per-origin concurrency limits and global reservation caps always enforced. Emergency kill switches: global execution, provider, tenant/property, notification and demo publishing; revocation remains available. No switch disables security enforcement. Re-enable only after recorded root cause, safe test and explicit operator review.

Reconciler scans bounded indexed batches of expired leases, unpublished outbox items, stale reservations, orphan staged artifacts and unknown delivery states. Compare actual provider usage before releasing ambiguous reservations; conservative reserve remains pending until expiry/reconciliation decision. Fence expired jobs before cleanup. Reconciliation operations idempotent and scoped; no broad cross-tenant repair command. Track number of repaired/skipped/failed items with correlation ID. Startup reconciliation never replays expired or unauthorized actions. Incident recovery requires original assertion independent retest and P09/P12 review, not a green platform health probe.

## 6. Capacity, economics and retention

Use measured p95 billable browser time, not assumed wall duration. For N eligible occurrences in a scheduling window W seconds, rough utilization = N × p95 duration / (W × safe concurrency). Include confirmation/infra retry headroom and per-origin constraints; target below saturation, verify with fixture load. For paid monitoring prioritize due contracted jobs over acquisition scans, fair share across active tenants, bounded queue. If overloaded, stop new prospect work and disclose missed coverage rather than silently reduce paid frequency. Record browser-seconds, requests, artifact bytes, internal attempts, logical run units, and operator review/support minutes separately; financial provider bill reconciled to P21/K04, not log count. Cost alerts must account for pending reservations and price version. Optional AI spend cap remains zero.

Operational logs proposed 14 days in R1/R2 and up to 30 days for approved recurring operation; audit records, billing records and evidence have their own purpose-specific retention defined by P27/K03/legal. Confirm values before live deployment; shorter lawful/contractual constraint wins, do not promise deletion before backup aging is specified. Aggregate non-sensitive metrics only as needed; no raw customer logs to research. Encrypt backups, limit access and review retention settings in P30. Test deletion and revocation across derivatives and backups before paid service.

## 7. Operator readiness and verification

Health page shows current runner capacity, jobs by state, oldest eligible job, circuit states, last scheduler success, active policy stops, coverage gaps, budget reserved/settled, unsent approved deliveries, latest backup/restore drill and release ID. Do not imply all monitored sites healthy when execution is degraded. Link to restricted diagnostics, not raw payloads. Founder checks exceptions during agreed working window and reviews weekly cost/labor trends; no implicit permanent on-call obligation. Review suppression expiry, stale incidents and unresolved access incidents before increasing customer count.

| Test ID | Test / evidence |
|---|---|
| REL-01 | duplicate outbox delivery and concurrent claim: one logical run, stale fence rejected |
| REL-02 | worker crash mid-run: expired lease, safe retry or review; no falsely confirmed issue |
| REL-03 | scheduler outage and clock/DST change: correct occurrence identity and explicit missed coverage |
| REL-04 | storage failure/digest mismatch: no published incomplete revision, orphan cleanup tested |
| REL-05 | scope revoke while queued/running: no new unauthorized action; artifact grants revoked |
| REL-06 | exhausted atomic budget and provider outage: fail closed, no quota double charge, approved reads survive |
| REL-07 | notification timeout: unknown outcome retained, deduplication and safe recovery |
| REL-08 | synthetic secret/PII in error: no leak to logs/metrics/spans; bounded exporter failure |
| REL-09 | independent health check and circuit breaker: controlled failure detected, recovery gated |
| REL-10 | load fixture and restore drill: actual duration, coverage, recovery and cost recorded |

Map to AV-N04/N05/N09, AV-C01/C03/C04/C08, P28 and P30. R1 requires basic events, state classification and safe local recovery. R2 requires egress, publication, revocation, budget and visible errors. R3/R4 require applicable REL tests with real approved adapter and operational drill, no unsupported contractual SLA. No thresholds, load tests or reliability claims are verified by this specification.
