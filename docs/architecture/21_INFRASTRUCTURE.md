# Allvariant — Infrastructure, deployment topology and economics (P21)

**Checkpoint 07 | 2026-12-22 | Proposed budgets, not actual expenses.** P16 topology, P17 ledger, P20 provider compatibility, K02/K03 and plan catalog 0.2-draft define service counts. P27–P30 verify safety, reliability and release. No payment account, hosting or AI subscription activated.

## 1. Stage-specific infrastructure

| Stage | Deployment | Spending and gate |
|---|---|---|
| R1 fixture | Local Node/SQLite/Playwright + restricted files, isolated fixture network | $0 incremental vendor cost assuming existing hardware and Codex quota; no external network tests |
| R2 acquisition | Approved isolated runner, private hosted demo/control plane candidate | Keep local engine useful; only host after policy, auth/grant, redaction and commercial terms pass |
| R3 pilot | Always-on control plane and dependable runner with scheduler, private storage, verified recipient auth | Collect approved pilot payment before unnecessary paid resources; never sell unsupported cadence |
| R4 recurring | Same topology, measured queues/concurrency, backup/restore, alert delivery, cost and incident ops | Scale only when evidence of capacity/availability or workload requires it |
| R6+ | Optional API/SDK/MCP and separate research infrastructure | Demand, unit economics and data rights before expansion |

Separate dev, staging and prod. No prod secrets/client records in fixture jobs. Control plane can serve existing reports when runner unavailable. Hosting candidate Cloudflare static assets + Worker API + D1/R2, with Node runner on dedicated isolated compute if managed browser cannot meet policy. Cron materializes due occurrences; durable database job/outbox; initially a single worker slot and low-frequency polling/dispatch, optional Queues when measured need. Never run browser within user request. A laptop is acceptable for supervised development, not guaranteed recurring uptime. No Kubernetes, Redis, GPU or vector DB in current scope.

## 2. Published pricing snapshot (USD)

| Service | Published included usage / price | Implication |
|---|---|---|
| Workers paid | From $5/month; separate CPU/request limits | Control-plane base only, no promise entire system $5 |
| Browser Run | Free 10 minutes/day; paid 10 hours/mo then $0.09/hour | Shared duration, retries/idle session count; 10 included concurrent browsers averaged monthly then $2/additional average browser |
| D1 free | 5M reads/day, 100k writes/day, 5 GB total | Indexed queries, watch per-database cap |
| D1 paid | 25B reads, 50M writes, 5 GB included/month; extra rows/storage per current rates | Typical early metadata small, but no benchmark yet |
| R2 Standard | 10 GB-month free; $0.015/GB-mo old subscription rate, transitioning to $0.0185 | New subscriptions from Jan 1 2027 new rate; existing eligible subscribers transition Mar 15 2027; estimate at higher rate |
| Queues | Free 10k ops/day; paid 1M/month, $0.40/million overage | Messages <64 KB typically three operations (write/read/delete), retries extra; free retention 24h |
| Supabase | Free 500 MB DB/project, inactivity pause; Pro from $25/mo | Identity/database fallback; verify plan and operational needs |
| Resend | Free 3,000 transactional emails/mo, 100/day | Verified domain, no unsolicited bulk mail; check overage |

Source ledger E40–E53. Taxes, FX, domain, mailbox, extra concurrency, regional/contract terms and VM costs excluded. R2 operation class charges additional when free allowance exceeded. No assumption that any free quota can be resold without terms review. Browser Run cost illustration conditional on safety acceptance; it is NOT the selected production runner until proven. Dedicated runner costs use actual quote before approval.

## 3. Browser workload arithmetic

A run = one journey × one viewport/profile execution. Catalog plan limits unchanged: Essential 3 journeys × 2 profiles × 4 cycles/day = 24/day; Professional 6×2×6=72/day; Agency 15×2×4=120/day. Starter 2×2×2=8/day; pilot 3×2×2=12/day for seven agreed days =84 runs. Monthly counts use 30-day illustration, actual scheduled days vary; on-demand quotas are separate 100/300/500 for E/P/A. Internal confirmation retry consumes infrastructure only, not requested-run allowance. Measure browser billable wall time including connection/session overhead, not just step duration. Reserve 25% headroom in examples (not validated); if requested runs used add separately. Discovery/audits share independent budget pool and may consume same browser billing pool.

| Scenario (30 days) | Scheduled runs | Max requested runs | Hours with all requested +25% headroom at 30s/run | Browser overage + $5 base |
|---|---:|---:|---:|---:|
| One pilot (7 days) | 84 | 0 | 0.875 | $5.00 |
| One Essential | 720 | 100 | 8.54 | $5.00 |
| One Professional | 2,160 | 300 | 25.63 | $6.41 |
| One Agency | 3,600 | 500 | 42.71 | $7.94 |
| 2 Essential + 2 Pro + 1 Agency | 9,360 | 1,300 | 111.04 | $14.09 |
| 5 Agency | 18,000 | 2,500 | 213.54 | $23.32 |

Formula: `(scheduled + requested) × 1.25 × 30 / 3600`; price `5 + max(0,hours-10) × .09`, assumes monthly averaged concurrent sessions within ten, no other usage. Actual daily scheduling, idle time and slow jobs may substantially increase cost. At 60s/run, five Agency accounts use 427.08 hours and base + browser ≈ $42.54; at 90s 640.625 hours ≈ $61.76. Not a guarantee. Free 10 min/day allows about twenty 30s runs before overhead, so even one Essential at full cadence exceeds that allowance; local supervised fixture work first. Do not split accounts to evade limits.

Dedicated runner planning reserve: $15–$50/month for small isolated VM/runner, not verified vendor quote or performance estimate. Add control plane $5, auth paid reserve $25 if necessary, storage/email/domain/backup and contingency; budget $50–$100/month before five clients as working envelope (not a spending approval). If safe isolation needs more compute, revise scope or reserve rather than weaken controls. Founder budget/hardware unknown. Do not spend on model APIs; optional AI budget initially zero until P13 evaluation.

## 4. Storage and data economy

Retain raw artifacts only when needed for evidence and for shorter operational periods under agreed policy; persist compact pass summaries. Example 20,500 logical monthly runs, 25% additional attempt workload =25,625; assuming 5% need evidence, 0.5 MB average gives 0.64 GB of new evidence/month; retaining 90 days ~1.92 GB plus metadata and snapshots. If every attempt retains 2 MB, ~51.25 GB/month, ~153.75 GB at 90 days, illustrating why capture-on-failure and bounded retention matter. Actual artifacts vary; do not delete evidence promised to client without policy. R2 example at 154 GB-month less 10 GB included × $0.0185 ≈ $2.66 storage only, operations separately. Traces may be far larger/sensitive; quarantine, cap size and retain only according to need. Never share raw trace automatically. D1 metadata use indexed bounded projections and historical aggregates; object data outside DB. On expiry revoke access first, delete objects and derivatives with audit, verify backup aging. Catalog retention controls (30/60/90 days evidence and summary windows) remain unchanged.

## 5. Cost control, capacity and scheduling

Central budget service: reserve before queue, enforce per-run scope + tenant contract + global daily/monthly budgets; use atomic counters and provider metering reconciliation. Provisional acquisition cap from P07/P08 unchanged: five unique HTML pages, five top-level attempts including repeats, depth two, two redirects, 30 seconds/navigation, 180 seconds wall total, 200 requests/25 MB, one active browser per origin and artifact limits. No independent cap reset between modules. Global initial development external execution disabled until P27/P28; after gate start one slot and operator-approved daily test budget. Configurable hard dollar/seconds limits approved by founder; sample alerts 50/80/100% reservation utilization, stop at cap, report coverage gap not site failure. Prioritize contracted runs over prospect audits; per-tenant fairness and spread cadence over time. No burst at midnight or storm after outage. Job deadline, lease/fence, timeout and cleanup; schedule expiry/cancellation rechecked. Provider invoice is external truth for billable usage, app ledger estimates reconciled. Vendor alerts not necessarily hard caps, so maintain app controls and manual kill switch. Provision enough capacity for measured p95 run duration, queue waiting and retries; if unable to meet agreed cadence, disclose and renegotiate rather than false success.

## 6. Operational readiness and recovery

Deploy versioned artifacts from approved private CI, environment-separated secrets, no root credentials in runner. Record build hash, schema version, provider and recipe versions. Run controlled smoke tests after migration; roll back application only if DB schema compatibility retained. Backup metadata and private evidence inventory; encrypted backup with restricted access, restore in isolated env and reconcile jobs/grants/objects. Provisional R4 internal goals daily backup and tested recovery; no contractual RPO/RTO/SLA until measured and agreed. Heartbeats and coverage gap alerts, redacted structured logs with correlation ID, metrics for queue age, execution, policy denial, provider errors, spend, artifact growth and delivery. P29/P30 will specify alert thresholds, on-call/support hours, restore and incident response. If runner down, preserve existing reports, mark monitoring delayed, stop new risky actions; no failover until equivalent safety tested. Regional data handling, legal DPA and customer preferences reviewed before hosting. No provider claims about enterprise security or 24/7 human response.

## 7. Commercial economics and release decision

Existing B05 model and pricing unaffected. Founding first three accounts $399/$599/$799 for three periods; standard $499/$799/$999, private $249 Starter, paid pilot $99/$199 with agreed credit. Five accounts at standard 2E+2P+1A = $3,595 MRR, not net profit. For illustration, three eligible founding (2E+1P) and two standard (1P+1A) = $3,195 MRR for discount period. Deduct actual infrastructure, payment/FX, refunds, acquisition, taxes and founder labor; use B05 hours estimates only until measured. Infrastructure cheap does not justify unlimited support or workload. Five Agency accounts $4,995 standard gross, expected human hours must be measured; sales scope and test maintenance dominate economics. No guaranteed first client or revenue.

R2 gate requires tested egress, private publication, data retention/access and actual compatible run environment. R3/R4 require approved scope/payment and dependable execution, billing/usage reconciliation, provider terms, restore and support process. Measure per-run p50/p95 time, cost per approved demo, defect precision/recall on fixtures, actual queue delay, service labor, customer outcomes. Open questions Q08/Q09/Q15/Q17/Q22 remain unresolved until measured. No provider purchases or deployment instructions executed.
