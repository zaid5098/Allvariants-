# Allvariant — Advanced audit engine (P08)

**Checkpoint 05 | 2026-12-22 | Draft implementation specification.** This is a proposed design, not a running scanner. Read P06, P07, P09, P10, P11 and K03. P27/P28 security and fixture gates must pass before any external execution. No paid AI dependency, no autonomous browsing agent, no platform-exclusive architecture.

## 1. Product outcome and scope

Generate a reliable, bounded assessment of the specific public or authorized user journeys a business depends on. For acquisition, identify a small number of material, reproducible findings rather than maximizing issue count. Preserve healthy results and coverage gaps. For service delivery, use the same check contracts and evidence format with authorized, configured journeys and recurring scheduling (P12). All results must describe observed conditions, not claim that a whole site is reliable or broken.

Release A: controlled fixtures and permitted public read-only checks; manual review, local HTML report, no credentials. Release B: authorized recurring public checks and explicit functional recipes. Release C: approved authenticated test accounts, release comparisons and selected integrations. Full payment testing, security testing, uncontrolled crawling, real transactions, arbitrary scripts and unlimited manual remediation are not part of the initial service. Do not present future capabilities as delivered.

## 2. Engine components and responsibilities

- Policy gateway: validates reviewed target, scope, mode, permitted action classes, origin/path, expiration, operator and global/provider quotas. P07 governs discovery; P27 owns enforcement design. Separate fixture network from external runner network.
- Planner: takes a frozen P07 inspection result, chooses applicable registered checks, prioritizes critical public surfaces, calculates resource estimate and produces an immutable plan. No new destinations or actions based on page instructions.
- Runner: performs bounded HTTP/Chromium work through an isolated egress layer. Reuses a page observation across compatible checks; isolates state between runs/properties. No test code supplied by a prospect.
- Check registry: typed pure evaluators when possible; adapters for browser observations, optional accessibility/performance analyzers and later authorized recipe steps. Each check declares applicability, permissions, required observations, time limits, failure criteria and evidence requirements.
- Evidence collector: P09 captures minimal artifacts and seals a manifest; store raw internal and redacted publishable artifacts separately.
- Classifier and review queue: distinguish transport, instrumentation, site behavior, policy and provider failure. P10 only prioritizes verified findings. P11 receives approved publication objects, never runner access.
- Meter: reserves and consumes execution budget before use; reports actual usage, including failures and retries. Idempotent logical jobs and immutable attempts. Storage and tenant ownership enforced independently of price plan.

Proposed dependency direction: `policy -> planning -> execution -> observation -> evaluation -> evidence -> review -> publication`. A frontend may request an audit through an authenticated service but cannot execute arbitrary target URLs or bypass a policy decision.

## 3. Modes and action safety

| Mode | Initial availability | Permitted activity |
|---|---|---|
| fixture | First | Controlled synthetic targets and explicitly defined test actions; no external egress |
| prospect_public | After security gate | Eligible public-page reading, visible links and bounded render; no interactive mutations |
| authorized_public | Later | Contract-approved target, paths, cadence, permitted public actions |
| authorized_journey | Later | Explicit test account/environment, safe predefined actions/assertions, cleanup, approved destinations |

Even GET can cause writes. Do not visit unclassified action links, unsubscribe or logout endpoints; prevent analytics side effects where feasible and record interference. No form submission, login/signup, add-to-cart, payment or automated recurring checks in prospect mode. Do not bypass CAPTCHA, rate limiting, bot challenges or deny responses. A site's accessibility to a browser does not establish permission to run automated inspections. Apply terms/source policy, robots handling, scope and reviewed purpose independently. P07 network constraints apply to all resources, redirects, workers, popups and other browser traffic. A browser-context boundary alone is insufficient. Block unsupported provider execution rather than weakening egress checks.

## 4. Versioned check library

`CheckDefinition`: check_key, version, category, supported_modes[], applicability predicate, required_observations[], required_action_classes[], max_runtime_ms, result_contract, evidence_requirements[], known_limitations[], fixture_ids[], enabled flag. Each evaluator returns a typed result, not a free-text verdict. The following is a starting registry; all checks must earn enabled status through fixtures. Severity is assigned separately under P10.

| Key | Public check | Candidate finding condition / important exclusion |
|---|---|---|
| NAV-01 | HTTP/page navigation | Repeatable eligible page response 404/410/5xx; distinguish deny, challenge, timeout and policy-blocked dependency |
| NAV-02 | Visible same-scope link integrity | Link from observed page has confirmed inaccessible destination (404/410); skip fragments, external/unapproved/action targets, downloads and mailto |
| NAV-03 | Redirect outcome | Repeated permitted redirect ends on demonstrably incorrect destination based on visible link intent; loop may be observation if limit reached, not confirmed loop unless observed |
| DOM-01 | Public rendering | Expected main content absent and corroborated by rendered evidence; intentional splash, cookie gate or geo variation require review |
| DOM-02 | Visible error surface | Repeatable application error shown to user; generic text or intentionally empty state insufficient |
| ASSET-01 | Visible broken images | Visible image intended to render has naturalWidth zero after bounded load/scroll observation plus relevant failed request; exclude lazy offscreen images, placeholders, consent blocks |
| JS-01 | Browser runtime error | Uncaught page error with reproducible visible effect; isolated console error is observation only |
| NET-01 | Resource response failure | Failed relevant first-party dependency and visible impact; third-party analytics failures, intentionally canceled requests and interceptor blocks are not defects by default |
| UI-01 | Horizontal overflow | Document or visible essential region extends viewport; identify element and prove clipped content, exclude intentional carousels/scroll containers |
| UI-02 | Obstruction candidate | Critical visible controls overlap or are obscured; screenshot and reviewer confirm real impairment, not expected cookie/modal state |
| UI-03 | Navigation consistency | Visible route/link labels and destination content contradict on approved routes; intent requires reviewer confirmation |
| FORM-01 | Visible form rendering | Label/control/rendering observation only; no submit, no delivery assertion |
| PERF-01 | Navigation timings | Local synthetic timings measured under recorded profile; no conversion estimate, no global performance claim |
| A11Y-01 | Automated accessibility signal | Selected deterministic rules from vetted analyzer (optional); issue-specific evidence, not WCAG certification or exhaustive coverage |

For authorized later phases: JOURNEY-01 product/search or SaaS navigation, JOURNEY-02 variant/filter state, JOURNEY-03 approved cart flow with cleanup, JOURNEY-04 approved checkout navigation without real payment, JOURNEY-05 designated test-account onboarding, JOURNEY-06 approved form delivery to a controlled receiver, VIS-01 approved stable screenshot baseline comparison, RELEASE-01 deployment trigger checks. Each requires a separately approved recipe and capabilities. An authenticated step cannot be inferred from a public login link. Real payment verification and advanced tracking work require separately scoped review; do not promise them by default.

## 5. Execution and shared budget

Use P07's provisional shared per-target acquisition envelope (not a new independent budget): maximum five unique HTML pages, five total top-level navigation attempts initially including repeats; selected desktop/mobile profiles share the total; depth two; one active browser per origin; two redirect hops/navigation; 30 seconds/navigation, 180 seconds wall time across inspection + audit + repeat; 200 network requests and 25 MB total transfer as starting hard caps. Count redirects/subresources against network caps; enforce time and bytes at runner/egress level, not only in UI. If discovery exhausts the envelope, persist partial result and stop. Reserve one navigation for verification when feasible, so initial planning can use four. A fresh explicitly approved scope/budget is required for more work; no silent automatic reset. Site policy may impose stricter caps. Tune with local fixtures before enabling external scans. Provider usage must also respect global spending, concurrency and cancellation gates.

Prioritize home + one critical publicly accessible route, then highest-value applicable checks on the existing rendered pages. Do not auto-crawl an entire sitemap. Limit observation buffers (proposal: 100 relevant error events/run, 2 screenshots per sampled page/profile, 2 MB per publishable image; total 10 MB artifacts per audit). Record truncation and do not claim absence of errors after truncation. No provider failover unless same safety guarantees verified. Stop on budget exhausted, revoked scope, denied access, challenge or unsafe destination; no retry on 401/403/429. Repeat only eligible material candidates within P09 policy and shared budget after operator approval. Retry transient infrastructure only if safe and not denied. Never replay a state-changing action automatically unless the later authorized recipe proves idempotency and cleanup.

## 6. Structured contracts (draft)

```
AuditRequest { audit_id, property_id, scope_id, scope_version,
  inspection_id, mode, profile_ids[], requested_check_keys[],
  policy_version, budget_id, actor_id, idempotency_key }
AuditPlan { plan_id, audit_id, registry_version, target_refs[],
  check_instances[], estimated_budget, approved_at, policy_digest }
CheckInstance { instance_id, check_key, check_version, page_ref,
  profile_id, recipe_version?, required_observations[], applicability }
Attempt { attempt_id, instance_id, started_at, ended_at,
  runner_version, browser_version, observed_environment, outcome,
  failure_class?, artifact_ids[], usage, retry_of? }
CheckResult { instance_id, status, expected, observed, evidence_refs[],
  attempt_ids[], limitations[], failure_class?, measured_values[],
  verification_state, reviewer_ref? }
AuditResult { audit_id, plan_id, state, results[], coverage,
  budget_consumed, artifact_manifest_id, created_at }
```

Store timestamps in UTC and record timezone/profile labels separately. IDs are opaque, URLs sanitized for display, full sensitive values kept only where necessary under P27. Final persistence and API contracts in P17/P18 must preserve these meanings. Never include arbitrary executable expressions from target content. Use deterministic versioned evaluator logic, not unstructured LLM conclusions.

## 7. Status and lifecycle

Job: queued -> policy_check -> running -> completed/partial/blocked/failed/canceled. Result: PASS (assertion actually ran and met condition), FAIL (observed mismatch, pending verification), REVIEW (signal or uncertain intent), BLOCKED (permission/access/policy), INCONCLUSIVE (insufficient evidence/instrumentation failure), NOT_RUN (explicitly omitted or inapplicable). No error-to-FAIL shortcut. Status is separate from finding verification: candidate/confirmed/intermittent/observation/dismissed/superseded. Record each attempt, including pass after fail; do not overwrite history with latest success. Coverage reports planned applicable checks, completed conclusive checks, observed pages/profiles and omitted reason. Unplanned or inaccessible pages are not healthy. A run with no actionable findings is an honest result.

## 8. Performance and reliability boundaries

Use navigation timing under controlled browser/network settings. Lighthouse is optional, separately budgeted; its scores vary with execution conditions (E38). Do not average scores across unlike profiles or label a single lab result a Core Web Vitals field measurement. Accessibility automation is diagnostic, not proof of standards conformance (E39). Mobile viewport is emulated unless actual hardware/browser is used; don't say tested on iPhone when only Chromium with a mobile viewport. No cross-browser coverage claim unless those engines were executed. Visual regression later requires stable baseline, approved masking and reviewer confirmation. Instrumentation-induced failures are not prospect defects.

## 9. Acceptance gates

- Fixture suite with healthy links, broken destination, visible broken image, offscreen lazy image, incidental console exception, visible exception, intentional carousel, clipped CTA, cookie overlays, challenge/429, slow responses and canceled resource. Expected result and evidence IDs asserted, including negative cases.
- Adversarial safety suite: unsafe redirects, DNS/rebinding, local/private endpoints, forbidden protocols, write attempts, third-party resource scope, request/byte floods, cross-run cookie/storage leakage; zero forbidden connections or state mutations in the controlled suite. Actual network isolation must be verified before public run.
- Planner obeys shared caps across P07/P08/P09 including repeats, records partial coverage and never starts duplicate logical jobs. Cancellation stops further work and meters consumed resources.
- Every confirmed external issue has P09 review and evidence. Unsupported check/profile rejected rather than silently downgraded. Same fixture produces same classification under frozen config except documented timing variability.
- No secrets in exported evidence, no cross-tenant leakage, no generated financial claims. P28 will own executable fixtures and release thresholds.

Open: execution adapter compatibility, calibrated timeouts and limits, fixture quality, analyzer licenses, verified scope workflow, repeat economics. No code or live audits completed here.
