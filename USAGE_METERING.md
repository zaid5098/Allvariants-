# Allvariant — Usage metering and service limits (K04)

**Checkpoint 12 | 2026-12-22 | Proposed implementation specification.** Read with K02/K03/catalog 0.2-draft, P12, P17/P18, P27–P31. D047 manual commercial operations is authoritative. No billing gateway, automatic invoicing, automatic overage charges or payment webhooks. Metering protects service scope and operating economics, not a usage-based charging product.

## 1. Units and plan matrix

A logical run is one configured journey version and one viewport profile at one scheduled occurrence or approved request. A cycle is the collection of logical runs scheduled for a journey across its configured profiles. An attempt is a physical execution of a run, including retries. Browser seconds measure actual provider usage where available, not logical run count. Provider sessions may span several attempts: record provider billing units once, then allocate estimated shares without double counting. No conversion from seconds to customer charges.

| Plan | Properties | Total journeys | Profiles | Cycles/day | Nominal scheduled runs | Additional requested runs/term | Users | Small changes/term |
|---|---:|---:|---:|---:|---:|---:|---:|---:|
| Pilot | 1 | 3 | 2 | 2 | 84 / 7 days | 0 | 2 | 0 |
| Starter (private) | 1 | 2 | 2 | 2 | 240 / 30 days | 0 | 2 | 0 |
| Essential | 1 | 3 | 2 | 4 | 720 / 30 days | 100 | 3 | 1 |
| Professional | 2 | 6 | 2 | 6 | 2160 / 30 days | 300 | 5 | 2 |
| Agency | 5 | 15 | 2 | 4 | 3600 / 30 days | 500 | 15 | 3 |

Catalog remains source of plan values; this table is a documentation projection. All limits account-wide unless otherwise specified; no per-property multiplication of total journeys. For a full 31-day Essential period, 744 scheduled executions are nominal; not a violation of a fixed 720 cap. Actual schedule depends on approved active journeys/profiles, cadence, safe operating windows and calendar. Additional-request allowance is fixed per contracted monthly period regardless of month length, no rollover. Pilot 7 days after agreed start; not a monthly subscription. Free prospect work uses a separate internal budget and does not provision a customer plan. Scope authorization never derives from an invoice or a limit.

## 2. Three independent controls

1. Scope and security: tenant/project roles, approved target, allowed operation, scope version, current consent, network isolation and credential restrictions; fail closed.
2. Commercial entitlement: active service period, effective immutable contract snapshot, available feature and quota. Named-user, property and journey activation enforce limits transactionally, including concurrent requests; disabled historical entities do not grant new capacity until their scheduled jobs are stopped. Conditional features require implementation and separately approved configuration.
3. Operational resource budget: per job/site/account/provider/concurrency and founder-wide limits on physical browser time, attempts, artifacts, storage, email, optional AI, and operator workload. Internal hard caps override a paid plan when safety or financial risk requires; mark affected coverage unavailable and notify, never claim full coverage.

K03/P12/P27 remain binding. A high score, customer request, paid invoice, admin role or AI output cannot bypass any of these controls. Pilot and Starter have no customer-requested-run allowance; operator-initiated verification under agreed scope remains internal and bounded. No silently paid extra runs.

## 3. Minimal storage contracts (P17 overlay)

- `contract_versions`: immutable approved plan/catalog revision, override reasons and effective features/limits; currency/amount separate from usage. `service_periods`: explicit start/end UTC instants, IANA service timezone, schedule revision and lifecycle. Intervals half-open [start,end); compute local calendar boundaries once and store actual instants. No overlapping active periods for same account. Do not calculate renewal by adding 30 days indiscriminately.
- `quota_buckets`: tenant + period + dimension unique; integer capacity/reserved/consumed, nonnegative, version. Requested runs and discretionary changes use separate buckets. Entity counts computed transactionally or maintained with reconciliation. Scheduled coverage is tracked separately, not debited against requested allowance.
- `usage_events`: append-only unique tenant/event key, period, project, run/job/attempt where relevant, meter kind, integer units, estimated/actual classification, provider reference, cost in integer microUSD if known, source and timestamp. No raw customer secrets. Corrections reference original event, reason and approver; net units cannot become negative. Keep fiscal and usage retention distinct.
- Reservation state `reserved -> consumed | released`; consumed once per logical requested execution dispatched, not per attempt. Bind reservation to immutable job identity, policy/scope and period, idempotency key and expiration. Internal retries share logical run ID with separate attempt IDs. Late provider usage stays attributed to original work, not a new period. Unknown actual costs remain unknown, not zero.
- Minimum operator projection: plan, current period, configured/allowed counts, due/completed/blocked/missed coverage, requested remaining, physical usage, estimated/actual cost, review queue and alerts. Client projection hides provider economics, internal sales and unrelated projects. No card/bank data or full payment receipts in usage records.

Use backend service commands, not arbitrary browser-written counters. P17 composite tenant keys and atomic adapters apply. Local SQLite transactions first; hosted adapter must prove atomicity under concurrency before real paid workload. If transaction cannot guarantee job reservation and enqueue consistency, use durable transaction/outbox pattern and reconcile; no unsafe read-then-write fallback.

## 4. Admission and settlement

For one requested operation resolve the exact journey/profile batch and idempotency fingerprint; authenticate and authorize; determine the current contracted period and scope; validate all planned actions; check global and per-account resource caps; reserve requested count and operational budget atomically with job/outbox creation. A deployment event for six journeys and two profiles consumes twelve requested units if all twelve are dispatched. Proposed default: reject the entire batch if not enough capacity; an operator may explicitly resubmit a smaller authorized subset. Duplicate request with matching fingerprint returns original job; conflicting payload with same key returns conflict. If period or scope expires before dispatch, cancel and release undisbursed reservations. Worker rechecks scope, contract and budget at dispatch and at sensitive action boundary.

Upon confirmed dispatch, consume requested unit once and record attempt. If worker dies after claim but before dispatch confirmation, reconcile durable runner evidence and lease/fence; do not free a reservation just because time passed. If cannot establish whether external work started, quarantine and keep capacity reserved until resolved; avoid duplicate execution. Pre-dispatch cancellation releases reservations exactly once. Provider failures and verification retries add internal operational units; if a customer-requested run never delivered due solely to platform/provider failure, an approved compensating allowance event may restore its original requested unit exactly once (no automatic credit in money, no double restoration). Normal target failure is a valid execution and not refundable usage. Record missed schedules and no unsafe catch-up bursts. No new target contact after scope revocation, even if prepaid.

Run outcome and accounting state are separate. Fenced completion and idempotent event inserts protect against old workers. Actual provider meter may arrive late; replace estimated cost in the projection using linked actual/correction events instead of summing both. Do not rewrite closed period history; show late adjustments against original period. Reconcile provider aggregate against job attribution; unallocated overhead remains visible at platform level, not arbitrarily billed to customers.

## 5. Limits and operator decisions

Proposed requested-quota notices at 80% and 100% once per period/dimension, reset after renewal; hard denial for optional new requests with `QUOTA_EXHAUSTED` and `reset_at`. Resource caps are different: soft warn, hard pause, persist reason and missed coverage, contact operator. Denial cannot advertise a guaranteed fix or automatically buy capacity. Scheduled entitlement remains separate from customer request cap, but hard safety budget can pause both. Add-ons and overrides require a written quote, verified funds if required and effective contract revision. Never auto-expand scope or expose other clients' usage. Routine repairs to contracted tests are included; discretionary small change up to K02's 30 minutes, one approved request counts once after work begins; estimate larger work and seek agreement instead of silently using hours. Operator hours are internal economic measures, not hidden client hard caps on normal contracted obligations.

## 6. Economics and reconciliation

For each period show contracted USD amount, approved discount/credit, confirmed gross receipts, provider fees, FX/settlement, refunds/reversals, execution/evidence/notification cost, setup and maintenance time, and other direct costs. Gross collections are not earned revenue; finance recognition and tax treatment determined with accountant. Nominal MRR is agreed recurring rate normalized to month, excludes pilots and one-off services, separately report overdue/cancelled; do not include unaccepted quotes. Cost per verified finding uses verified count, undefined when zero. Gross contribution estimate = recognized service revenue minus direct delivery costs including imputed founder time if chosen; report separately from cash receipts. Existing 5% payment/FX reserve is hypothetical; update forecasts with actual fee and FX, not by changing price automatically.

Example: Essential 720 scheduled plus 100 requested full utilization; 30 seconds each and 25% retry/headroom = 8.54 browser hours in a 30-day model. Actual provider billed sessions, minimum fees and concurrency can differ. At the same workload 60 seconds yields 17.08 hours. Not a quote or guaranteed spend. Include idle time, setup, acquisition, evidence storage, support and retries separately. Cap optional AI at $0 until separately approved. Daily internal reconciliation after runner settlement; weekly operator review of unresolved reservations, unexplained provider usage and accounts near safety cap. Monthly snapshot of direct costs before quoting renewal. Small customer base can use external bookkeeping plus a minimal internal summary, no financial analytics product required.

## 7. Acceptance gates

- MTR-01 catalog projection matches every tier; scheduled counts vary correctly with February, leap day, DST and explicit service windows; pilot 84 nominal; no requested runs for Starter/Pilot.
- MTR-02 simultaneous last-unit requests, duplicate requests, expired/revoked scope, old worker and cross-tenant quota access cannot exceed or leak capacity.
- MTR-03 batch admission all-or-none, cancellation release once, retry no additional customer debit, provider error compensating credit once, unknown dispatch quarantine, late actual cost reconciliation.
- MTR-04 80/100 notices deduplicated; hard cap marks missing coverage; no auto purchase, overage charge or inaccurate passing status.
- MTR-05 midperiod contract revision preserves historical limits and consumption; renewal resets only new period; no carryover, negative balances or old-job transfer.
- MTR-06 client views tenant/project-safe, no internal cost or unrelated evidence; usage mutation operator/worker scoped and audited. Restore replay cannot duplicate usage or reanimate revoked jobs.
- MTR-07 operator compares actual costs vs budget using synthetic provider statements first; production meter must be verified against selected provider.

Build minimum operational budget and idempotent usage foundation during fixture/acquisition milestones; customer quota/period controls before paid pilot or recurring activation as applicable. No real payment or execution needed to test these contracts. Detailed financial dashboard deferred until workload proves need.
