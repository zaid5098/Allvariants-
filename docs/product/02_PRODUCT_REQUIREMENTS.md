# Allvariant — Product requirements (P02)

**Checkpoint 06 | 2026-12-22 | Draft PRD; not an implementation record.**

P01 owns vision, P03 cross-feature rules, P04 journeys, P05 gates, P06–P12 engine specifics, K03 entitlements, P27 security and P28 testing. Requirement IDs remain stable for future traceability; changed behavior needs a recorded decision and tests. A = acquisition release; B = limited paid pilot; C = recurring delivery; D = optional later extension. A/B/C are minimum release gates, not scheduled dates. All rows are planned/unverified.

## 1. Roles and access

| Role | Allowed scope | Exclusions |
|---|---|---|
| Internal owner | Manage operator permissions, provider budget, contracts and pause controls | Cannot override consent, privacy or safety policy |
| Operator | Assigned prospect/account work, reviewed scopes, approved test configuration, findings and publication within role | No access to unrelated client secrets; sensitive actions logged |
| Prospect recipient | Read a particular approved snapshot and permitted export via grant | No global search, live execution, raw logs, other prospects or client portal |
| Client administrator | Own tenant's permitted properties, users, reports, requests | No platform settings, unsafe targets, arbitrary runner code or other tenants |
| Agency administrator | Own tenant portfolio and delegated project assignments | No access outside agency tenant or unauthorized downstream assets |
| Project viewer | Assigned client project only, approved report/issue access | No unrelated project or billing access |
| Worker identity | Specific leased run and required resources only | No broad admin access, direct external publishing or arbitrary destinations |

Roles and entitlements are independent. A signed service agreement does not grant every operator or client account access. Apply deny-by-default authorization server-side and to artifact access and job dispatch, not merely UI. P27 will establish identity and authorization details.

## 2. Acquisition functional requirements

| ID | Requirement | Acceptance evidence | Owner |
|---|---|---|---|
| AV-A01 | Manually create/import accounts with source, company, domain and cohort | Dedup preserves source provenance; duplicate merge is reversible/audited; unknown fields not fabricated | P06 |
| AV-A02 | Score commercial fit independently of permission and findings | High-fit denied target cannot run; unknown factor remains explicit | P06/P10 |
| AV-A03 | Freeze scope, purpose and shared budget before observing | Expired or denied scope blocked; fixture network isolated; override cannot bypass policy | P07/P27 |
| AV-A04 | Inspect supported public surfaces and record applicability | Known fixture route classified; action links and out-of-scope navigation skipped | P07 |
| AV-A05 | Execute versioned bounded deterministic checks | Healthy fixture passes; intentionally broken fixture returns appropriate candidate; budget exhaustion visible | P08 |
| AV-A06 | Preserve attempts and classify transport, site, provider and policy outcomes | Denied/challenged/timeout cases never falsely confirmed as site defect | P08/P09 |
| AV-A07 | Verify, redact and approve evidence | Repeat/corroboration and reviewer mandatory for confirmed published claim; secret-redaction test passes | P09 |
| AV-A08 | Rank technical issues with separate severity, confidence and relevance | Transparent rationale; no aggregate site-health or money-loss fabrication | P10 |
| AV-A09 | Generate prospect-specific immutable demo snapshot | Only approved evidence and current scope included; genuine vs simulated separated; preview before publish | P11 |
| AV-A10 | Protect shared demo and evidence access | Expired/revoked/cross-snapshot grants denied; no scan-on-view; no indexable private evidence | P11/P27 |
| AV-A11 | Export verified issue context in Markdown and JSON | Same schema version and approved evidence revision; missing root cause omitted; redaction and scope checked | Handoff addendum |
| AV-A12 | Track manual outreach and suppression | Record status, approved message reference and opt-out; no automatic send; contact data not published | B06/L14 |
| AV-A13 | Record failed/partial/healthy coverage and insufficient findings | Report honestly when no confirmed issue exists; no forced positive finding | P09/P11 |
| AV-A14 | Operate with no external AI provider | Complete fixture-to-report/export pipeline with AI disabled | P08/P11/P13 |

A scope decision and fixture/security gate precede external prospect audits. Private external publishing requires its own access/redaction gate. A local fixture demo may omit hosted features but must label fixture evidence. No automated signups, checkout mutations or security probes on prospects.

## 3. Paid pilot requirements

| ID | Requirement | Acceptance evidence | Owner |
|---|---|---|---|
| AV-B01 | Record approved quote, payment confirmation, pilot activation and expiry | One pilot scope, actual seven-day agreed window, no unintended auto-renew | K03/L12/L13 |
| AV-B02 | Record authorization for property, actions, test environment, frequency and credentials | Revoked property blocks queued and new work; unauthorized recipe rejected | P12/P27 |
| AV-B03 | Configure named journey recipes with explicit expected outcomes and profiles | Operator approves version; known fixture failure and controlled successful path distinguished | P08/P12 |
| AV-B04 | Provide secure approved reports and bounded monitoring within pilot agreement | Authorized viewer can retrieve evidence; no anonymous portal or cross-project access | P11/P12/P24 |
| AV-B05 | Independently retest a reported fix | Original assertion fails before controlled fix, passes afterward; blocked retest inconclusive | Handoff addendum |
| AV-B06 | Track actual browser, storage and operator effort | Reconcile attempts with meter; actual costs not invented; retries internal | K04/P21 |
| AV-B07 | Deliver closing report with coverage, limitations and offer | Distinguish verified findings from unknowns and describe next steps | P26/B06 |
| AV-B08 | Safely expire pilot and handle credentials, access and data | Stop schedule, revoke credentials/access as agreed, retain/delete per policy | K03/P27/P30 |

No customer-specific quote may promise features that fail acceptance or are unsupported by the provider. Pilot is not comprehensive security testing; real payment tests and production changes require separate explicit review and agreement. Manual invoicing and provisioning are acceptable with an audited ledger.

## 4. Recurring service requirements

| ID | Requirement | Acceptance evidence | Owner |
|---|---|---|---|
| AV-C01 | Schedule authorized journey-profile occurrences | Unique occurrence key, DST-aware cadence, no backlog storm | P12 |
| AV-C02 | Enforce current effective plan and scope | Essential second property denied, agency downstream viewer isolated, no surprise charges | K03 |
| AV-C03 | Maintain incident state and history | Verified failure creates/dedupes incident; repeat retained; recovery and recurrence distinguished | P12 |
| AV-C04 | Deliver alerts and weekly summaries | Approved channels; redacted notification; duplicate delivery suppression; coverage gaps included | P12/P26 |
| AV-C05 | Support eligible requested/release-triggered runs | Atomic quota reservation, idempotent trigger, retry not debited as optional run | P12/K03 |
| AV-C06 | Provide secure portal and scoped white-label delivery where entitled | Direct API and signed artifact isolation tests pass | P24/P27 |
| AV-C07 | Maintain versioned journeys and evidence | Changes reviewed; no silently weakened assertions; baseline reset explicit | P12 |
| AV-C08 | Surface service degradation and budget stops | Missed, late and blocked runs visible, operator notified, no false green | P12/P29 |
| AV-C09 | Pause, renew, downgrade, cancel and offboard | Effective dates and scopes respected; history export/deletion as agreed | K03/K05/P30 |
| AV-C10 | Record support and maintenance workload | Measured labor, response timestamps and recurring contribution by account | B05/Q06 |

## 5. Deferred requirements (not contracted by default)

| ID | Capability | Entry condition |
|---|---|---|
| AV-D01 | Explicit GitHub issue creation | Customer need, scoped integration, revocation and duplicate prevention tested |
| AV-D02 | Read-first MCP/API/CLI/SDK | Real repeated export demand, threat model and tenant-safe API verified |
| AV-D03 | Authorized patch proposals | Separate agreement, branch isolation, customer review, independent validation; no automatic deploy |
| AV-D04 | Optional AI diagnosis and research | P13/P15 benchmarks, data consent, budgets, evidence-grounded outputs |
| AV-D05 | Self-service SaaS | Paid demand, reliable onboarding, support capacity, abuse controls, billing and release gates |
| AV-D06 | Proprietary models / benchmark publication | Data rights, documented baselines, reproducible uplift and independent holdouts; no current training commitment |
| AV-D07 | Customer codebase security intelligence | Separately authorized service, professional competence, security methodology and review |

## 6. Non-functional requirements

| ID | Requirement | Evidence before release |
|---|---|---|
| AV-N01 | Safety controls outside model/runner content | SSRF/egress/redirect/resource scope, rate and action tests; fail closed if provider lacks controls |
| AV-N02 | Tenant isolation and secret management | Direct object and artifact access matrix; no raw credentials in logs, reports or exports |
| AV-N03 | Evidence integrity | Immutable artifact manifests, provenance, timestamps, check/version IDs, correction/revocation |
| AV-N04 | Bounded cost | Hard time/request/byte/concurrency caps, atomic budgets and explicit stop reason |
| AV-N05 | Reliability | Leases, idempotency, recovery, cancellation, no falsely successful retry; controlled fault tests |
| AV-N06 | Accessibility and responsive UX | Keyboard, focus, readable status without color alone, mobile layout; no certification claims |
| AV-N07 | Portability | Local deterministic path, adapter contracts, provider failures don't block report reading |
| AV-N08 | Privacy lifecycle | Data inventory, retention by contract, deletion and export, evidence grants and backups policy |
| AV-N09 | Operational observability | Run status, latency, error classes, cost and coverage, redacted logs with correlation IDs |
| AV-N10 | Truthful commercial claims | Feature flags and approved plan catalog align with actual tested capabilities, docs and copy |
| AV-N11 | Learning data governance | Purpose/right fields, default no training, separated research datasets and lineage; no silent reuse |
| AV-N12 | Change traceability | Requirements mapped to tests, observed behavior and supported claim before release |

Exact throughput, latency, availability, recall and precision thresholds require controlled benchmarks P28/P29. Zero known cross-tenant leaks, forbidden actions or false-confirmed findings on defined healthy fixture set are mandatory release blockers, not a claim of absolute security or accuracy. Record fixture counts and limitations. No feature is marked released simply because a UI exists.

## 7. Decisions not made here

P16–P21 select stack, persistence, identity, scheduling/queues, network isolation, host and providers; P22–P26 own interaction design; P27–P30 own technical and operational release checks. Pricing and discount definitions remain unchanged in K02/K03/catalog 0.2-draft. No public billing, vendor commitment, live testing permission or coding instructions are established by this PRD.
