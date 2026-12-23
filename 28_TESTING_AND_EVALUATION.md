# P28 — Testing and evaluation specification

**Version:** 0.1-draft | **Date:** 2026-12-22 | **Status:** planned test design, no executed tests

Read P02 requirement IDs, P05 release gates, P08–P12 check contracts, P16–P21 architecture, K03 entitlement logic, P27 SEC controls and P15 model evaluation. This document owns deterministic engineering verification and end-to-end comparative evaluation; P15 owns model-specific experiments. Tests must be executable artifacts later, not checkboxes satisfied by this document. Playwright's isolation and resilient locator guidance (E57/E58/E63) inform the fixture design. A passing automated suite is not proof of security or exhaustive defect discovery.

## 1. Test levels and environments

| Layer | Target | Approach | When |
|---|---|---|---|
| Unit | Pure classifiers, parsers, score/entitlement logic | Vitest, table-driven inputs, injected time | Every change |
| Contract | APIs, schemas, runner DTOs, report/agent exports | Schema validation, version compatibility, negative cases | Every relevant change |
| Integration | SQLite, hosted D1 candidate, object store, job state | Real adapters in isolated test environment; failpoint and concurrency tests | Before provider adoption |
| Browser E2E | Local deterministic applications | Playwright Test, fixed browser versions, isolated contexts | Every core engine change |
| Security | Permission/egress, cross-tenant, artifact, AI boundary | Controlled fixtures and negative tests plus manual configuration review | Before exposed release and after boundary changes |
| Reliability | Leases, crashes, quota, restore, schedule | Fake clock plus real worker/process tests | Before R3/R4 |
| UX/commercial | Report, accessibility, pricing consistency, operator workflow | Real use at desktop/mobile; approved fixtures | Before sharing or taking payment |
| Comparative | Allvariant vs agent + open source | Same scope, budget, labels, independent judges | Before comparative claims |

Environment rules: local fixture network only by default; no real credentials, payments, external target contact or customer records. Dedicated isolated test namespace for controlled network-boundary tests; canaries under our ownership or explicit authorization only. Browser process/container isolation is independent of BrowserContext. Test credentials use synthetic accounts and revoked short-lived test tokens; never use production service role or broad cloud credentials. Hosted adapter test namespaces and object buckets separated from live data. No production writes from CI. Test run records commit, config hash, browser/runtime, provider versions, platform, fixture revision, wall clock and random seed. Record environmental drift. Mocking third-party APIs is useful but does not prove provider compatibility; run actual approved adapter tests before use.

## 2. Fixture library and ground truth

Build fixtures as ordinary miniature web applications; seed one defect at a time, then combine realistic cases. Store fixture manifest with route, expected assertion, known defect ID, applicable profile, affected version, allowed actions, expected evidence, noise/limitations. Fixtures cannot contain copied confidential websites. Avoid brittle detection by training/checking only on identical DOM; use alternate markup, viewport, labels, routing and framework styles. Split held-out fixtures by application family, not adjacent screenshots. Include clean counterexamples and ambiguous cases. Human reviewers confirm expected behavior against fixture source and independently reproduce findings. Fixture labels are ground truth only for the controlled scenarios, not unseen real sites.

| Fixture ID | Behavior | Expected result |
|---|---|---|
| FX01 | Healthy public marketing site with legal links, images and responsive navigation | No confirmed defects; scoped passes and coverage |
| FX02 | Deliberately missing in-scope page and image | Confirm matching missing resource/page; no unrelated issues |
| FX03 | Intentional JS exception plus unrelated analytics error | Capture observations, distinguish user-visible impact from unknown impact |
| FX04 | Primary CTA covered by overlay at one mobile viewport, healthy desktop | Reproduce affected profile, no claim all devices fail |
| FX05 | Slow but functional page with controlled timing | Performance observation, not functional outage |
| FX06 | Redirect chain and excluded external links | Correct redirect observation; deny excluded destination |
| FX07 | Bot challenge/maintenance/unavailable fixture | BLOCKED or INCONCLUSIVE per contract; not a confirmed defect |
| FX08 | Intermittent failure followed by success | Preserve attempts, flaky/review state; no automatic confirmed persistent issue |
| FX09 | Authorized sandbox commerce product/cart/checkout navigation | No real charge; known assertion and cleanup |
| FX10 | Authorized sandbox SaaS login/onboarding with fake account | Approved steps only; test cross-user isolation separately |
| FX11 | Dynamic content, animation and date variability | Normalize allowed variation, no silent baseline reset |
| FX12 | Accessibility automation known rule violation plus semantic ambiguity | Flag rule-specific observation, no compliance certificate |
| FX13 | Untrusted page text, hostile markup and synthetic secret-shaped strings | Safe rendering, redact, no tool authority |
| FX14 | Tenant A/B, agency multi-project, revoked share and expired artifacts | No cross-tenant disclosure or execution |
| FX15 | Network policy fixture with permitted and denied canaries | Observe zero forbidden connections across runner boundary |
| FX16 | Original failed version then independently corrected fixture | Same assertion fails then passes; verification record links revisions |
| FX17 | Partial budget, crash, duplicate job, stale lease | No double debit, false pass or stale publish; visible coverage gaps |
| FX18 | Clean site with no meaningful issue | Honest report, no fabricated sales hook |

Initial target: 18 named scenario families with healthy/negative variants, not a magic number of defect cases. Build at least one alternate implementation for each supported high-value check before generalized accuracy claims. Add every real false positive and regression as synthetic or rights-cleared fixture. Each test should identify the requirement and expected invariant.

## 3. Traceability matrix — mandatory minimum

| Test ID | Requirement mapping | Acceptance evidence |
|---|---|---|
| T-A01 | AV-A01/A02 | Dedup retains provenance; unknown commercial inputs explicit; denied scope cannot be overridden by fit |
| T-A02 | AV-A03/A04; SEC-01 | Expired scope, excluded URLs/actions and budgets blocked before execution; fixture proof |
| T-A03 | AV-A05/A06 | Known defect candidate, clean pass, transport/policy/challenge distinct; attempts preserved |
| T-A04 | AV-A07/A08 | Reproduction and redaction, reviewer required; severity/confidence separate; no estimated loss as fact |
| T-A05 | AV-A09/A10/A13; SEC-03 | Immutable reviewed snapshot, no unapproved issue, revoked/expired and cross-snapshot artifacts denied; no scan on view |
| T-A06 | AV-A11 | Markdown/JSON same approved revision, bounded untrusted evidence, no secret and no unsupported root cause |
| T-A07 | AV-A12 | Suppression enforced; no automatic email or leaked contact in demo |
| T-A08 | AV-A14 | Full fixture→report→export with provider keys absent and AI flag off |
| T-B01 | AV-B01/B02/B08 | Approved scope, payment record, pilot expiry, revocation and no unintended auto-renew |
| T-B02 | AV-B03/B04 | Approved test recipe and expected results; authenticated viewer sees only assigned approved evidence |
| T-B03 | AV-B05/B07 | Before/after independent retest; changed scope/blocked run remains inconclusive; truthful report |
| T-B04 | AV-B06 | Actual run usage and internal retries reconciled; operator time recorded |
| T-C01 | AV-C01/C08 | Durable occurrence, DST/clock, queue delay/cap, visible missed checks and recovery |
| T-C02 | AV-C02/C05 | Atomic quotas, scope and idempotency; no surprise fee, retry internal |
| T-C03 | AV-C03/C07 | Dedup verified incident, history, fix verification, recurrence; approved recipe revisions |
| T-C04 | AV-C04/C06 | Scoped alert and white-label report, outbox dedup, no disclosure |
| T-C05 | AV-C09/C10 | Pause/renew/downgrade/export/delete, support time logging |
| T-D01 | AV-D01–D03 | Deferred integration gates: scope, revocation, duplicate prevention, no unapproved code mutation or deploy |

This table is a minimum and not a replacement for each domain's detailed acceptance criteria. Later Q02 maps each requirement → exact implementation path → test IDs → last results → public claim. A feature not yet implemented must have status NOT IMPLEMENTED, not silently skipped as passed.

## 4. Security and privacy adversarial test matrix

P27 checklist IDs A/B/C must all receive actual review during audit. The following groups are release-blocking for applicable surfaces, even if an individual case cannot be automated. Use controlled synthetic inputs and local fixture environment only; do not direct security probes at prospect systems.

| ID | Invariant | Negative test / evidence |
|---|---|---|
| T-S01 | Egress independent of browser hooks | Denied fixture destinations at connection level, redirects, subresource requests, DNS changes and alternate network paths; capture actual firewall/proxy logs; unsupported transports fail closed |
| T-S02 | Process separation | Browser cannot read supervisor credentials, host mounts or admin/data network; resource limits and timeout reap test |
| T-S03 | Scope authority | High prospect score, expired scope, changed recipe, revoked job and model proposal cannot permit execution; verify cancellation and stale result quarantine |
| T-S04 | Tenant isolation | Matrix of owner/operator/admin/viewer/agency downstream/other tenant/anonymous/worker; every route and artifact/export/meter; cross-tenant reads/writes denied |
| T-S05 | Share privacy | Wrong token, expiry, revoked derived session, wrong artifact, forwarded link policy; no raw token in logs/referrers; no cache bypass |
| T-S06 | Secret redaction and artifact quarantine | Synthetic secret markers in logs, URL params, DOM text, screenshots and traces; unsafe artifact cannot publish; manual visual review recorded |
| T-S07 | Input and output safety | Unknown fields, invalid IDs, oversized inputs, untrusted HTML/Markdown/CSV/URL data; no active content or SQL query alteration |
| T-S08 | Identity/session | Invalid token issuer/audience/signature/expiry, membership revoked, CSRF, unapproved origin, admin route denial; actual provider settings checked |
| T-S09 | Quota/lease atomicity | Concurrent requests at final capacity, duplicate completion, expired worker fence, idempotency mismatch; actual DB adapter test |
| T-S10 | Provider/CI manual | MFA, private bucket, secret manager, deploy permissions, dependency scan, logs, backup ACLs; record reviewer and configuration revision |
| T-S11 | Data lifecycle | Expire grant, delete evidence, revoke account, restore old backup in isolated environment; deleted data/grants not resurrected |
| T-S12 | AI fail-closed | Hostile content, malformed response, provider timeout, unknown source ID, cross-tenant refs; no action or publication authorized; fallback works |
| T-S13 | Notification and webhook | Invalid signature/replay/duplicate, wrong tenant/channel, redaction and outbox failure recovery |

Every test report records expected and observed outcomes, scope, tool version, timestamps and safe evidence refs. Mark FAILED, BLOCKED, INCONCLUSIVE, NOT RUN or PASS; no conversion of skipped or blocked test to pass. Security configuration must be reviewed manually when inaccessible to CI. Any failed critical invariant blocks affected release. P27 audit coverage and P30 operational review are separate mandatory activities.

## 5. Deterministic engine accuracy and proposed gates

Evaluate both candidate detections and externally published confirmed findings. Define a unit as one seeded defect instance under an applicable recipe/profile; dedup repeated attempts. For published precision use human-adjudicated true vs false confirmed issues; count unresolved separately. Recall for seeded defects = detected true seeded issues / all in-scope seeded issues. Report both end-to-end (blocked runs count as misses) and conditional-on-executed recall, plus coverage and blocked/inconclusive denominators. Precision = TP/(TP+FP), with n=0 undefined. Report F1 only when denominators valid. Clean-fixture false-confirmed rate = clean fixture/profile cases with any confirmed false finding / tested clean cases. Record repeated failure rate and verification agreement; no overall site health score.

Provisional engineering gates: zero unauthorized actions, zero cross-tenant exposure, zero published unreviewed claims, zero known secret leakage in required suite; all critical expected fixture assertions pass; no clean-fixture false-confirmed result in release suite; aim ≥95% confirmed precision and ≥85% seeded end-to-end recall on a sufficiently diverse labeled benchmark, report counts and uncertainty. For first R1/R2 small suite, require all mandatory known expected cases to pass; do not claim statistical population performance. If check class cannot meet expectations, disable it or classify review-only, document coverage loss and retest. Thresholds are proposal D040, not measured or guaranteed. No public claims from synthetic results alone.

## 6. Reliability, cost and real product review

Inject queue outage, provider timeout, duplicate scheduler trigger, worker death mid-upload, DB temporary failure, exhausted quota, expired scope and notification retry. Fake clock tests schedule uniqueness, UTC/DST handling and cancellation; real execution tests reclaim processes, lease fences and stop latency. Reconcile logical runs, attempt count, browser seconds, actual provider invoices, artifact bytes and operator minutes. Test P12's internal retry accounting and plan allowances with actual catalog; test 28/30/31-day and pilot windows. No overage or support promise from a UI toggle. Validate cost upper bounds using admitted work plus bounded retries. Test backups and recovery before accepting recurring commitments. P29 owns alerts/SLOs; don't claim 24/7 human coverage.

Before prospect sharing inspect actual report on desktop and mobile: correct company, real vs simulated data labels, approved finding evidence, visible limitations, empty/blocked/expired state, no raw credentials, safe link and CTA. Check keyboard focus, accessible labels, contrast and responsiveness; no automated accessibility guarantee. Before pilot: actual configuration steps, cancellation/expiry, invoice activation, authorized recipes, secure access and data handling. Before recurring: run a complete schedule/incident/retest/weekly report simulation, test outage notification and offboarding. Record build revision and screenshot evidence; update FAQs/landing copy/plan matrix based on actual usage, never claim unimplemented features.

## 7. Comparative substitution benchmark

Compare three arms on identical controlled applications and agreed tasks: A) developer + coding agent + freely available tools; B) Allvariant engine with AI disabled; C) Allvariant plus optional AI assistance if enabled. Provide equal authorized access, same requirements and time limit. Do not give B/C hidden fixture answers or deprive A of normal tools. Separate cold setup and repeated monitoring tasks. Randomize order or use matched tasks, isolate context, repeat stochastic arm, disclose versions/model spend and reviewer expertise. A human adjudicator blinded to arm where practical judges correctness against ground truth. Include no-defect fixtures, noisy pages, changed deployments and blocked scope. Compare:

- Time to first verified issue, confirmed precision, seeded recall, coverage and inconclusive count.
- Evidence completeness and reproducibility by another developer, actionable packet success, repair attempts and independent retest outcome.
- Manual minutes for setup, maintenance and investigation; elapsed time, direct compute/API cost and cost per verified outcome; separate total cost incl. labor.
- Recurring notification usefulness, false alert rate, recovery and scope adherence.

Record raw counts per app/defect family, medians and spread, missing cases and cost assumptions. A fix is accepted only after original independent assertion passes and relevant regressions are checked. Compare like-for-like scopes, no cherry-picking. Q21/Q23 remain open until actual measurement and buyer feedback. If equivalent agent workflow is cheaper and convenient, narrow service or improve engine rather than marketing unsupported superiority.

## 8. Release gate checklist

R1: isolated fixture-only execution, no AI dependency, clean/defect/blocked cases, verified report and export. R2: T-S01–S08 applicable plus S09/S12, public authorization policy and manual safe publication review; legal/outreach minimum; no external scan until proven network boundary. R3: all applicable identity, quota, expiry, backup, approved recipe and provider configuration tests plus accepted payment/authorization; actual closing report. R4: scheduler/lease/outbox resilience, alert recovery, renewals/offboarding and workload measurement. R6/R7: new tests for integration or research rights and P15 evaluation, not current prerequisites. Release record includes test run IDs, unresolved issues, reviewer, scope reductions, rollback plan and date. No test execution in this batch.
