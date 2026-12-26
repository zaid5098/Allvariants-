# Allvariant — Decision Log

**Version:** 1.1 | **Date:** 2026-12-22 | **Status:** Initial working register

Accepted = direction explicitly supported by founder in discussion; Proposed = advisory choice/hypothesis requiring validation or confirmation at its decision gate. Deferred = out of current scope. Acceptance is not evidence of market demand or implementation. Historical proposals are preserved below to avoid silently treating illustrative examples as final commitments. New entries use stable IDs; supersede rather than erase material decisions. Dates indicate recording date, not necessarily the original discussion date.

| ID | Status | Decision | Rationale / alternative | Revisit trigger |
|---|---|---|---|---|
| D001 | Accepted | Working name Allvariant; supersedes RevenueGuard | Founder selected Allvariant; minimize naming work; keep configurable | Before significant brand investment/public release; clearance needed |
| D002 | Accepted | Cash-flow track: first paying US customer, then 4–5 recurring customers and $2K–$5K gross MRR | Protect time for learning and separate venture-scale startup; do not optimize for valuation now | Founder changes target or actual workload/economics invalidate it |
| D003 | Accepted | Managed website reliability/QA as initial business | Demonstrable public-facing problems and reusable browser automation; not generic freelance development or a SaaS launch | B02–B04 reveal weak paid demand or unsafe demo feasibility |
| D004 | Superseded by D019/D020 | Start with independent Shopify development/maintenance agencies; direct stores adjacent | Portfolio leverage and technical buyer; direct stores may be easier to close or more profitable | Compare actual agency alternatives, prospect access and sales outcomes |
| D005 | Accepted | Prioritize prospect qualification, audit, verification and personalized demo engine before full operations/client platform | Founder explicitly prioritizes best possible demo for suitable prospects; avoid building full SaaS before sales | Evidence that minimal secure delivery requires an earlier component |
| D006 | Accepted | Reusable core with per-account configuration; controlled managed-service scope | Avoid custom application for every prospect; support 4–5 accounts without consuming all founder time | Actual onboarding and maintenance hours show templates insufficient |
| D007 | Accepted | Create organized context documents before development prompts | Founder explicitly asked for detailed context first; separate founder/engineering/runtime concerns | Founder authorizes implementation; relevant gates met |
| D008 | Accepted | Product content, policies, pricing restrictions and docs included in lifecycle; verify against actual product | Founder requested complete commercialization, actual usage review and organized files | Each feature or provider change; before claims or policies published |
| D009 | Proposed | First paid pilot: $199, seven days, one authorized storefront, three scoped journeys | Reduce initial trust barrier; alternative fixed-scope audit or different price | B05 price research and buyer response; define delivery/support and payment scope |
| D010 | Proposed | Recurring prices: $499 direct; agency $749 or $999 examples, scope unresolved | Goal arithmetic; not validated competitor parity or demand; price examples varied in earlier discussion | B05 and K02 approve canonical plan catalog; record supersession |
| D011 | Proposed | Local-first Node/TypeScript and Playwright; SQLite; React/Vite; cloud adapters later | Use existing Codex credits, open-source tools, portable execution; alternative managed monitoring or other stack | P16/P20/P21 compatibility, security, cost and operating evaluation |
| D012 | Proposed | Deterministic checks first; AI optional, no paid deep research model required by default | Reliable evidence, predictable costs; AI-assisted summaries may help but not establish facts | Controlled evaluations demonstrate measurable benefit and safe processing |
| D013 | Accepted boundary | Unsolicited public checks only where permitted, low-impact and read-only; separate authorization for interactive/recurring workflows | Respect scope, minimize disruption and avoid fabricated claims | New capability requires P27 review and appropriate authorization; not relaxed by sales pressure |
| D014 | Proposed | Manual personalized outreach, private links and human-reviewed findings; no bulk sending | Trust and cost control; avoid generic scans and unsolicited attachments | B06 channel testing and current compliance review |
| D015 | Deferred | Brand protection/reseller intelligence and future developer infrastructure company | Founder is interested but acquisition/QA is first priority; reuse modules only when justified | Stable recurring income or explicit change of priority |
| D016 | Accepted | Universal guidance plus project-specific context and handoffs; model-independent Markdown | Founder requested cross-chat continuity, separate implementation specs and broader learning | When actual repository workflow requires consolidation or reorganization |
| D017 | Proposed | Manual invoicing and configurable account entitlements before automated subscriptions | Low number of customers; backend limits still necessary; alternative automated billing after demand | B05, K03–K06, payment/legal feasibility and actual administrative burden |
| D018 | Proposed | Human review during prospect sales and material incident publication; scoped business-hour support | Avoid alert noise and 24/7 founder obligations; alternative escalation tiers later | Pilot feedback, actual incident frequency and customer expectations |

## Batch 02 decisions (2026-12-22)

| ID | Status | Decision | Rationale / alternatives | Revisit trigger |
|---|---|---|---|---|
| D019 | Accepted | Platform-independent web reliability engine; agencies, SaaS/AI web products, commerce as research cohorts; Shopify not required | Founder clarified and accepted broader audience. No promise of automatic universal coverage. Supersedes D004's narrow direction. | New application types or authorization constraints require profile review. |
| D020 | Proposed | Agency-first candidate priority with parallel direct SaaS and commerce research; suggested 10 candidates per cohort | B02–B04, E01–E22 show existing competition and named vendor-reported adoption; no proven best cohort. | Actual qualified replies, paid pilots, workload and retention. |
| D021 | Accepted workflow | Preserve universal files during project-specific batches; consolidate only when useful near final handoff | Founder requested no repetitive universal edits; update project decisions/index/handoff as needed to avoid stale instructions. | Universal contradiction or explicit founder request; record any future change. |

## Decision conflicts to resolve explicitly

- D009/D010 are not authorized prices or promises. The later pricing matrix with $999 and earlier $749 agency package are both examples. No silent default in implementation or public copy.
- D011 is a stack candidate. Earlier Hono/Cloudflare architecture illustrations did not establish production vendor selection. Verify supported browser features, regions, concurrency, data terms, cost and portability.
- Historical D004 narrowed market exploration but does not establish that agencies have unfilled demand. Evaluate competing tools, internal QA and service alternatives.
- D005 prioritizes acquisition but does not postpone safety, access control or evidence review needed for external sharing.

## New entry template

### D022 — [decision title]
- Date / owner:
- Status: Proposed / Accepted / Deferred / Superseded
- Decision and scope:
- Alternatives and reasoning:
- Evidence IDs or source references:
- Implications / affected documents:
- Revisit trigger:
- Supersedes:

The canonical record of live product restrictions will be the approved plan catalog, not this log. The log records why the policy changed and what must be updated. No runtime prompt, provider purchase, external outreach, test authorization or legal approval is conferred by these entries.

## Batch 03 pricing proposals (2026-12-22)

| ID | Status | Decision | Rationale / revisit |
|---|---|---|---|
| D022 | Accepted direction | Managed setup, support and maintenance are central to pricing, not self-service seats | Founder explicitly distinguishes managed service; scope must be bounded |
| D023 | Proposed, supersedes D009/D010 as current quote hypothesis | $199 seven-day pilot, one-time conversion credit within 14 days; $499 Essential, $799 Professional, $999 Agency monthly, standard setup included | B05/K02 and draft JSON own values; confirm founder capacity, buyer response and deliverability before publication |
| D024 | Proposed | Backend entitlements separate authorization, scheduled service, client extra usage and operator retry costs; no surprise overages | K03; verify with acceptance tests before real delivery |

## Batch 04 — acquisition and introductory pricing (2026-12-22)

| ID | Status | Decision | Reason / revisit |
|---|---|---|---|
| D025 | Current planning direction, not published or validated | Retain D023 standard rates; founding offer first three distinct accounts, $99 pilot and $399/$599/$799 for first three monthly billing periods, then disclosed standard rates. Credit actual paid pilot amount once within 14 days of completion. | Reduce trust friction without another blanket reduction; validate through collected payment, workload and renewal. Three-account cap supersedes earlier illustrative five-founding-account scenario. |
| D026 | Proposed scope defaults | Private $249 Starter, one property/two journeys/two cycles/day, no public tier or founding discount. Additional limits in draft catalog/K02/K03. | Offer narrower scope rather than discount everything; confirm deliverability and scope before quote. |
| D027 | Proposed engineering direction | P06/P07: manual-first acquisition, versioned source and scope policy, fit separate from permission/readiness, deterministic read-only discovery, explicit shared resource budgets, no AI dependency or automated sending. | Quality and safety first; benchmark fixtures and finalize P27/P28 before public testing. |

No change to universal guidance. No new vendor commitment or testing authorization.

## Batch 05 — core acquisition engines (2026-12-22)

| ID | Status | Decision | Rationale / revisit |
|---|---|---|---|
| D028 | Proposed engineering defaults | Deterministic versioned check registry, shared P07/P08/P09 acquisition budget, separate result and verification states; fixture-first. | Prevent cost multiplication and misclassification; benchmark and validate P27/P28 before any external execution. |
| D029 | Proposed quality policy | Confirmed external findings require independent repeat, corroboration and human approval. Severity, business relevance, confidence and fit independent; no overall health score or invented financial loss. | Credibility and accurate coverage outweigh finding count. Revisit after labeled fixture evaluation. |
| D030 | Proposed demo policy | Immutable reviewed snapshots; real evidence distinct from simulations; seven-day default private grants, restricted evidence, expiry/revocation; no automatic outreach or scan-on-view. | Validate access and redaction gates, retention obligations and operator workload before sharing. |

No price or universal guidance change. All technical thresholds remain proposed, not measured.

## Batch 06 — product, agent handoff and future options (2026-12-22)

| ID | Status | Decision | Rationale / revisit |
|---|---|---|---|
| D031 | Founder-directed scope; technical details proposed | Include AI-assisted builders in ICP; portable verified issue exports in acquisition MVP, independent authorized retest in pilot/recurring delivery. Later GitHub/MCP/CLI/API and patch proposals are optional, gated. | Close the QA loop without requiring repository access or paid AI. Agent handoff addendum and P01–P05/P12. |
| D032 | Founder-directed strategic option | Allvariant may evolve into venture-scale SaaS/infrastructure, or remain cash flow. Defensibility via execution, evidence, convenience, rights-cleared data, and measured substitution benchmarks. | Supersedes any earlier absolute separation of future startup. No model training budget or community/marketplace commitment; no client training data by default. |
| D033 | Proposed delivery defaults | P12 durable occurrence state, bounded safe retry, verified incidents, independent retests, no backlog flood, DST policy, coverage and cost accounting. | Benchmark P21/P28/P29 before approving; no SLA or provider commitment. |
| D034 | Accepted sequencing | Security references retained for later detailed P27; essential isolation, egress, authorization and redaction required before external execution. No customer security testing by default. | Do not confuse own production security with optional customer security product. |

Pricing D025–D026 and universal files unchanged. No runtime/development prompts, code, external scans, or models trained.

## Batch 07 — architecture and provider candidates (2026-12-22)

| ID | Status | Decision | Rationale / revisit |
|---|---|---|---|
| D035 | Proposed architecture | TypeScript modular monolith, separate isolated browser runner; local Node/Playwright/SQLite first. React/Vite and Hono; hosted Workers/D1/R2 candidate, Supabase Auth candidate, Postgres fallback if atomic contracts fail. | Keep no-cost fixture path; prove adapter parity and identity before hosting. No paid provider approved. |
| D036 | Proposed safety gate | Browser Run price is attractive but external execution blocked until actual network-level egress, isolation and compatibility are proven. Dedicated isolated runner fallback; no laptop production uptime promise. | P27/P28 controls required before any external use. No unsafe failover. |
| D037 | Proposed consistency contracts | Durable DB jobs/outbox, conditional reservations and leases/fences, tenant/project composite keys, private artifact grants, versioned APIs. Seven-day demo default from D030; 14-day catalog value treated as maximum, shorter retention wins. | Reconcile grant policy pending product/security review; no price/catalog changes. Verify concurrency and revocation. |
| D038 | Proposed infrastructure economics | Free tiers for eligible development; paid reliable hosting after approval; no required AI API. Browser cost sensitivity and storage examples in P21, VM reserve unquoted. | Verify actual billable duration, workload, commercial terms and account eligibility; preserve current prices. |

No implementation, purchase, provider activation, runtime or Codex prompts.

## Batch 08 — security and evaluation (2026-12-22)

| ID | Status | Decision | Rationale / revisit |
|---|---|---|---|
| D039 | Proposed mandatory safety gate | P27 SEC-01–06: independent network/process isolation, fail-closed scopes, tenant and grant checks, redaction, supply-chain review and AI outside authority. Preserve 63-item audit coverage; actual read-only audit and approved remediation later. | External scans and real data blocked until applicable tests and manual configuration verification pass. |
| D040 | Proposed evaluation defaults | P28/P15 controlled fixtures, clean negatives, seeded recall/precision, comparable agent baseline, review, uncertainty and security invariants. Numerical quality targets provisional; no measured claim. | Refine with actual held-out results, operator effort and cost. No relaxation of security gates. |
| D041 | Proposed optional AI/research policy | AI disabled by default, paid cap $0 pending approval, typed evidence-bound tasks and deterministic fallback; no customer training by default. Future specialized research rights and evaluation gated. | Enable only after measurable benefit, approved provider policy and P15 tests. No prompts, model spend or training now. |

## Batch 09 — functional UX before aesthetic design (2026-12-22)

| ID | Status | Decision | Rationale / revisit |
|---|---|---|---|
| D042 | Founder direction accepted; implementation details proposed | Defer final brand identity, palette, typography, landing page, animations, premium dashboard/demo styling and final marketing copy to a dedicated founder-reviewed design phase after core functional build. P22–P26 specify neutral replaceable UI, workflow and report contracts now. | Avoid premature styling and rework; preserve founder learning and input. Minimum accessible, clear and credible recipient experience, approved offer, evidence and secure sharing required before external outreach. No full visual-design phase as a coding prerequisite. |

## Batch 10 — operational readiness (2026-12-22)

| ID | Status | Decision | Rationale / revisit |
|---|---|---|---|
| D043 | Proposed reliability defaults | P29 structured redacted events, separate platform/target outcomes, explicit coverage, bounded circuits and internal alert thresholds. | Tune to measured workload and support hours; no SLA or 24/7 human response claim. |
| D044 | Proposed release/recovery controls | P30 staged release manifest, least-privilege CI, separate environments, daily backup target and isolated recovery drill with grant/scope/lease reconciliation. | Validate chosen providers and actual recovery; provisional RPO/RTO not contractual. No unsafe fallback or unreviewed spend. |
| D045 | Proposed build sequence | P31 I00–I13: minimal fixture vertical slice first, approved isolated external acquisition and private demo next, limited authorized pilot and recurring operations afterward. | Preserve D042 visual deferral, optional AI off, manual processes; commercial/legal stage gates and explicit founder authorization required. No prompts created. |

## Batch 11 — customer evidence and manual commercial operations (2026-12-22)
| ID | Status | Decision | Rationale / revisit |
|---|---|---|---|
| D046 | Proposed | Prioritize small multi-client maintenance agencies; test launched SaaS second and commerce third; build horizontally. | E71–E98 directional evidence, strong substitutes; reassess after interviews and pilots. No ICP exclusivity. |
| D047 | Founder direction accepted | Manual commercial invoicing and payment confirmation outside product, no self-serve checkout, auto subscriptions, gateway integration or automatic refund initially. K04–K06 simplify around entitlements, usage, invoice references, manual lifecycle and exceptions. | Low customer count; retain payment/compliance checks and server-side limits. Supersedes automated billing assumptions, not pricing. |
| D048 | Proposed | Keep catalog prices unchanged; benchmark independent verified outcomes against DIY and competing services; no feature expansion from desk research alone. | No purchase evidence yet. Revisit after actual objections, cost and renewals. |

## Batch 12 — manual commercial engineering (2026-12-22)

| ID | Status | Decision | Rationale / revisit |
|---|---|---|---|
| D049 | Founder direction preserved; proposed controls | K04–K06 implement manual external invoices, verified receipt records and explicit service activation; no gateway integration, automated checkout/subscriptions/refunds. Keep authorization, payment and operational budgets independent. | Minimal operator workflows for first 4–5 clients; prove account eligibility and terms before real payment. |
| D050 | Proposed operational defaults | Requested-run reservations, separate actual provider meter, no automatic overages; renewal reminders at 7/3 days and due date, manually approved terms and periods. No default grace or midterm proration automation. | Revisit after measured economics, contract review and customer demand; preserve catalog 0.2-draft. |
| D051 | Proposed payment readiness gate | PayPal Business candidate only; verify actual KYC, bank, purpose code, tax/export/invoice and legal requirements with appropriate professionals. No personal transfers or payment credentials in app. | E99–E104 provider desk research; no account activation, tax determination or actual receipt. |

## Batch 13 — documentation framework
| ID | Status | Decision | Rationale |
|---|---|---|---|
| D052 | Founder direction; details proposed | Agency agreements and manual signatures, SaaS-grade docs, technical internal specs; final text after product review. | No final promises before evidence. |
| D053 | Proposed release gate | L01–L04 stage-specific legal/privacy/authorization checks before relevant external actions; qualified counsel/CA review. | Public availability/payment is not testing authorization. |
| D054 | Proposed | Six page families from creator source; publish useful verified content only, separate public search from private data and training policy. | No guaranteed AI referrals or SEO outcomes. |

## Batch 14 — repository and context consolidation (2026-12-23)
| ID | Status | Decision | Rationale |
|---|---|---|---|
| D055 | Founder direction accepted | Universal and project files may be maintained as needed; record material changes and keep reusable knowledge separate. | Supersedes blanket freeze, not privacy or safety controls. U07 updated. |
| D056 | Proposed repository guidance | Root AGENTS, README, fail-closed env template, ignore rules, task reading routes and readiness review; no scaffold or toolchain install until authorized I00/I01. | Avoid excessive context, speculative packages and claims of executable readiness. |
| D057 | Consolidation, no new commercial decision | Latest decision/owner rules resolve historical next-action drift; K04–K06 manual billing, L01–L04 staged legal gates, D042 visual deferral, P27/P28 mandatory security; P14/P32 deferred. | Preserve pricing and safety; next P32 only on request. |

## Batch 15 — implementation prompts and continuity (2026-12-23)
| ID | Status | Decision | Rationale |
|---|---|---|---|
| D058 | Founder request; task briefs drafted | Prepare P32 I00–I13 using P31; authorize each unit separately; P14 remains conditional. | Separate prompt preparation from actual execution, preserve local-first and external gates. |
| D059 | Continuity process | Keep a short current handoff, archive V14 handoff, use a session checkpoint template for detailed actual evidence. | Fresh Codex sessions can resume without historical chat or duplicate work. |

## Batch 16 — master prompt expansion and product strategy
| ID | Status | Decision | Rationale |
|---|---|---|---|
| D060 | Founder clarification; proposed task decomposition | P32 remains concise index; detailed master task files per I00–I13 plus shared contract. | Better execution detail without loading all future tasks. Same milestone gates. |
| D061 | Documentation consolidation | Strategy master and private repository setup guide added; V15 handoff archived. | One present/future vision entrypoint; no new feature or pricing commitment. |

## V16 restoration

| ID | Status | Decision | Rationale |
|---|---|---|---|
| D062 | Documentation routing proposed for review | Register P33 as a separately authorized founder administration follow-on to I06. Begin with a read-only fixture view. Preserve P23 operator and P24 tenant boundaries and defer controls to the milestones owning their services. | Reuse the shell and canonical domain services. Preserve existing release gates and manual commercial policy. Confirm the first admin slice before scheduling implementation. |

## D063 — I01 implementation choice pending review, 2026-12-23

Use one private pnpm workspace with logical module boundaries. Node 24.22.3 and pnpm 11.25.0 match I00. Built-in SQLite keeps the local adapter disposable without an extra native package. The asynchronous domain port lets another adapter prove the same invariants later. Node SQLite remains subject to runtime API changes. Review before runtime upgrades or durable storage.

Direct dependencies checked against npm metadata include Zod 4.6.7 (MIT), TypeScript 6.0.3 (Apache-2.0), Vitest 5.1.2 and Node types 24.19.5 (MIT), Biome 2.6.9 (MIT or Apache-2.0). Keep lifecycle scripts disabled and release-age checks strict. Use a synthetic zero-run catalog until the actual catalog is recovered and approved. No paid entitlement, target authorization or remote workflow activation follows from these choices.

## D064 — I01 review and hosted verification gate

Keep manual dispatch and the read-only token. The GitHub API confirmed both pinned action commits. It reported zero required checks for main, while billing and Actions permissions endpoints returned HTTP 403. A hosted run requires verified access to included minutes and workflow dispatch. Local verification is the I01 acceptance evidence available for this review.

Fixture consistency is checked inside the seed transaction. Verification scans staged blobs as well as local files and reachable history. The scan detects selected credential patterns and private paths. Local SQLite and the synthetic catalog remain the only implemented persistence and catalog paths.

## D065 — I02 infrastructure preflight, pending founder review, 2026-12-23

Use the current Codex computer for ordinary development. For a fixed synthetic security probe, run a fresh Debian guest with QEMU software emulation, no NIC, an in-guest root supervisor and a dedicated unprivileged Chromium Headless Shell cgroup. This uses existing compute and public Debian packages without a new paid service. D034 and D036 still govern external execution. The [review and reproduction guide](../scripts/preflight/README.md) records alternatives and the [progress entry](PROGRESS.md#i02-infrastructure-review) records results.

- Native namespace creation and rootless Docker on this host failed the earlier gate. The guest supplies a distinct kernel without changes to the host security policy. The default-drop firewall is outside Chromium's control. The VM has no uplink even if guest policy fails. Guest root owns the test instruments, so this topology is restricted to the fixed synthetic scenario.
- Prefer the opt-in local probe over hosted execution for now. The GitHub I01 workflow is active, but free allowance, settings and available self-hosted runners could not be confirmed. D064 still applies. The VM requires neither a persistent runner nor an externally managed account.
- Standard guest time exposed Chromium startup timeouts under software emulation. The selected configuration uses instruction-based virtual time with a separate 480-second host cutoff. Actual business budgets, expiry and cancellation deadlines must use trusted clocks outside the guest. Guest timings cannot establish customer latency, cost or capacity.
- Review the fixture exception for guest loopback, the exact browser build, control-plane separation and limits before adopting this topology for I02. Revalidate after any kernel, browser, VM or policy change. Keep browser execution disabled in the application. External traffic requires a separately approved environment with independently observable destination enforcement and all relevant P27/P28 gates.

## D066 — Approved QEMU topology and I02 implementation choices

The founder approved D065 for synthetic development. Use its offline guest and direct Chromium Headless Shell launch. Recheck the live sandbox, cgroups, allowed request, worker firewall counters and listener controls before releasing the fixed GET. Verify cancellation, listener histories and resource events before accepting results. A previous run cannot authorize a new one. The host owns expiry, cancellation, billing-independent limits and the checkout lock. Guest root owns fixture enforcement. Only the kernel can permit the worker connection.

Review defaults are one concurrent VM per checkout, one page, six permitted GETs including probes, one MiB aggregate loopback traffic, zero retries, zero monetary budget, 480 seconds per VM, 710 seconds including setup and a 720-second grant. A local SQLite ledger reserves against 3,600 host seconds per UTC start day and settles elapsed usage. A crash leaves the full reservation charged for that day. These are local development choices. No commercial allowance, external network or production credentials are involved.

## D067 — I02 final security review

Retain the D065/D066 fixture topology. Restrict guest serial devices to the supervisor and verify the worker cannot write them, the supervisor's firewall snapshot or cgroup membership. Compare the live policy with the loaded policy at the gate and at completion. Require positive allow and denial counters from the final report before accepting success.

Bound host package preparation and preserve signal handling across repeated cancellation requests. Require owner-only local state and a regular single-link ledger. Reconcile late outcomes against the expiry and monotonic wall budget. The checkout, local OS user and guest kernel remain trusted. The daily ledger covers this checkout and attributes usage to the UTC start day. The fixture permits no external uplink. Keep production policy, external scope and real-site authorization at their existing review gates.

## D068 — I03 deterministic synthetic observations

Keep the approved I02 VM, firewall and metering. Add a separate I03 revision with one rendered fixture page, 13 exact one-use paths, no retries, a one MiB kernel cap and the same host limits. Navigation samples are read-only browser fetches of fixed visible links. Permit only the fixed expected redirect and the existing denied redirect probe. Challenge and timeout routes are isolated diagnostic scenarios. Keep prospect fit independent of scope and retain source rows so grouping can be rebuilt or a source withdrawn.

NAV-02, ASSET-01 and UI-02 v1 evaluate bounded observations from one profile. UI-02 requires agreement between two rendered-frame hit tests. No report confirms a defect. Authorization or containment failure suppresses the observation report. Dedicated evidence review and immutable artifacts belong to I04.

## D069 — I03 final review

Keep D068's synthetic import and bounded check scope. Correlate the website report with the exact set of post-gate fixture requests and retain the I02 firewall and process evidence checks. Stage the report until the supervisor returns verified after VM cleanup and ledger settlement. Treat unexpected visibility or obstruction of an optional control as inconclusive. Findings remain candidates and I04 owns immutable evidence and confirmation.

## D070 — I04 private synthetic evidence and review

Store immutable terminal attempts, allowlisted JSON artifacts and append-only review events in a private local SQLite file. The artifact digest covers the scoped IDs, revision, timestamps, storage class and typed browser observations. A digest verifies stored bytes. Capture provenance still depends on the trusted checkout and the verified I02/I03 guest controls.

An explicit repeat reserves the second and final slot for one audit and runs a fresh VM through the existing ledger and policy. Review binds to the latest attempt revision, review sequence and artifact digests. Require a local operator and a structured reason. Reproduced navigation and image candidates can be reviewed for confirmation. Repeated layout signals lack independent visual corroboration and stay observations. Confidence, localized severity and unknown commercial relevance remain separate. Retain only bounded JSON. Raw screenshots, traces, private text and publication are outside this increment. Reads and review fail closed after seven days or when required evidence is unavailable.

## D071 — I04 final review and downstream release gates

I04 accepts private structured fixture evidence only. Deny dismissal of healthy or otherwise ineligible outcomes. An authorized operator can append a revocation against the exact latest approval even when the artifact has expired or gone missing. Revocation never returns evidence or reopens access.

- **I05 local publication.** Require an immutable approved revision, safe Markdown/JSON and report projections, consistent claim sets and expiry/revocation checks. Keep screenshot display and export disabled until P09/P27 visual redaction, metadata stripping, safe encoding and recorded review pass P28 T-S06. If any later milestone introduces screenshots, these checks become mandatory before accepting them.
- **I07 hosted sharing.** Require scoped, expiring, revocable grants and server-side tenant authorization before hosted access. Validate hosted operator identity where applicable. Implement and test automatic retention enforcement and purge of expired artifacts and derived copies before hosting retained evidence. Document backup expiry and prove revoked or deleted material cannot reappear after restore. I11 operationalizes scheduled cleanup and recovery drills where needed.
- **I12 authenticated customer access.** Require production identity, tenant and project role enforcement, session controls and tested offboarding and deletion. I04 local UID, logical expiry and private JSON do not satisfy those release gates.

## D072 — I05 offline approved report snapshots

Use the private evidence database for an immutable local snapshot and a separate revocation record. An operator previews a typed draft and approves its exact digest and audit revision, with an explicit export permission. Each read revalidates I04 evidence, the current review history, expiry, tenant/project/property scope and the snapshot digest in one transaction. Missing or changed evidence denies the whole snapshot. Revocation remains possible when evidence is unavailable.

The report and both packet formats derive from the same bounded projection. Only confirmed navigation or image issues receive issue entries. Blocked checks, observations and unresolved candidates remain coverage counts. Omit screenshots, raw logs, free-form content, recipient links, commercial claims and AI. D071 governs the visual-redaction and hosted gates. Saved local copies cannot be recalled. Existing trusted local UID and fixture-only assumptions still apply.

## D073 — I05 final report review

Retain D072's strict shared projection and D071's release gates. Recheck export permission in both the store and renderer. Coverage separates observations and other unresolved candidates. Exclude confirmed, dismissed and superseded items from the other-unconfirmed count when they correspond to a candidate in the latest capture. Approval and revocation depend on the current evidence revision and scoped local operator. I06 may integrate the approved local commands. Screenshots, hosted identity and sharing remain gated.

## D074 — I06 local operator workspace

Use a single-operator, loopback-only UI on a trusted local host. The scoped session relies on a private process-lifetime bootstrap key. Keep intake unapproved for execution and dispatch only the fixed owned fixture through the canonical I02 supervisor and usage ledger. Use a scoped SQLite request key and single active-job interlock. If the operator process stops ungracefully and cleanup is unknown, retain the active interlock and preserve accounting for supervised recovery.

Reuse I04 evidence verification and I05 projection and rendering. Report approval binds the exact content, evidence revision and export permission. Keep payload-free local export records. D071 and D073 continue to govern hosted identity, screenshot evidence, purge and publication. After I06 review, authorize I07 contracts and the proposed P33 founder-only read slice separately. The scoped I06 operator session conveys no founder capability.

## D075 — I06 recovery and startup diagnostics

The operator journal records the trusted local Linux boot identity. A known change of boot can close a same-scope interrupted dispatch as containment-failed. Retain the request key, evidence history and original usage reservation. Same-boot, unknown-boot and legacy dispatches remain locked. This recovery assumes private state on the same trusted host. Do not share the ledger between hosts or use it as a distributed lease.

The guest's fixed Chromium startup checkpoint is allowlisted for operator diagnostics. Startup failures continue to require fresh, verified fixture evidence. Root cause remains unconfirmed. Sandbox, network isolation, deadlines and resource limits are unchanged.

## D076 — P33 local founder read capability

Activate the local founder view explicitly from the trusted founder OS account. Reuse the I06 HTTP shell, session mechanics, visual tokens and fixture ledger contracts. Use a separate loopback listener, process key, cookie namespace and authentication routes. The private OS account and checkout are the bootstrap trust boundary. A shared shell account is outside this model. Founder mode opens source ledgers read-only and gives its HTTP router no operator service. Scope data to the server-owned synthetic fixture and label the shared host usage meter explicitly.

Project only counts, bounded scoped jobs and allowlisted diagnostics, usage and local status. Keep the private access journal separate with request IDs, actor, route class, outcome and time. It provides local traceability under the trusted OS account model. Hosted identities, MFA and delegated roles, sensitive writes and exports remain gated by I07 and the owning domains. Preserve the complete P33 specification.

## D077 — P33 final local review

Bind founder mode to `127.0.0.2` and operator mode to `127.0.0.1`. Cookies are host-scoped across ports, so the separate host address complements D076's distinct cookie namespace and role. Require the exact bound address and origin. Hide authenticated content on navigation away and require server reauthorization on a persisted history restore. The private local OS account remains the trust boundary.

Keep P33's full roadmap. I07 gates hosted identity, MFA, revocation and transport. I09 owns pilot commercial actions, I11 durable operations and monitoring, and I12 tenant and recurring plan controls. Support, security/privacy actions, settings, billing/refunds, delegated access and exports require their owning service, scoped authorization and applicable review before release. Interactive reflow, keyboard, assistive technology and browser history restoration require browser validation.

## D078 — I07 local private delivery contract

Implement an in-process SQLite fixture adapter without a listener, operator UI publication action, execution dependency or provider. Require an explicit local environment identity, a trusted scoped operator verifier, the sharing kill switch and the exact current I05 approval digest. Reuse the I05 evidence and approval transaction for issue, exchange and delivery. No caller-provided ownership or role grants authority. D077 founder and operator boundaries remain in force.

Use digest-only, single-use fixture grants with a seven-day default, fourteen-day cap and shorter snapshot/evidence expiry. Exchange for a digest-only session of at most fifteen minutes and a clean location. Revalidate grant, session, tenant/project/property, exact snapshot and source evidence on each view. Use private no-store, noindex, no-referrer and restrictive content headers. Deliver sanitized HTML only. Separate audit events hold scoped IDs, normalized actors, action and time. Disable delivery through the kill switch while retaining revocation and authorized maintenance.

Expire access at read time, reclaim expired delivery rows on authorized use, and provide a separate scoped maintenance contract for expired source and report rows. Keep attempt and review history. Local row deletion is distinct from physical erasure, backup aging and scheduled provider retention. Restore only into a fresh instance with an in-memory delivery epoch so older grants and sessions cannot resume. Provider restore still requires authority, retention and tombstone reconciliation before reopening access.

## D079 — I07 final local security review

Retire every existing delivery adapter and close its database before restoring a fixture backup. Retirement is irreversible for that adapter. Start a fresh adapter with a new delivery epoch before reopening access. Hot database replacement is unsupported. Use a per-instance time high-water mark so an observed backward clock step cannot extend a credential. Decline redemption when less than one full second remains. Redemption, session creation and the audit event commit together.

These local checks do not satisfy hosted R2 identity, egress, private transport, secure storage, redaction, scheduled purge, recovery reconciliation or cost gates. I08 fixture-local work requires separate authorization. External execution and publication remain blocked by the existing release gates.

## D080 — I08 fixture acquisition rehearsal

Use the existing operator session and tenant/project/property scope for manual synthetic source review and outreach rehearsal. Intake, commercial fit and a rehearsal decision grant no execution or contact authority. Any audit used by the workflow must be owned by the existing fixed offline fixture runner and usage ledger. Preparing a rehearsal schedules no requests, reserves no browser time and adds no spend.

Bind a versioned rehearsal message to an exact I05 approval with confirmed fixture evidence. Record abstention when evidence is absent or a verified coverage report has zero confirmed findings. Recheck source withdrawal, suppression, and the current report before draft review or preview. Render an operator-only recipient rehearsal through D078/D079 and revoke its local grant before returning the HTML. Keep delivery credentials inside the process. Journal a manual rehearsal outcome separately from actual outreach. Suppression of the synthetic host is durable within the scoped workspace and applies across aliases, reimport and cases. This is no substitute for jurisdiction, source, consent and sender review before real activity.

## D081 — I08 final local review

A rehearsal draft, preview or manual review must match the template version recorded in the draft event as well as the exact current I05 report digest. A missing or unsupported version fails closed. D080's source, tenant, opt-out and private preview checks remain mandatory. A fixture rehearsal does not establish consent, external recipient identity, or commercial readiness.

Keep hosted R2 and external outreach blocked under D079/D080. I09 fixture work requires separate authorization. Paid pilot activation still requires approved scope and agreements, identity and isolation checks, legal/tax clearance and a verified manual payment record.

## D082 — I09 fixture pilot commercial boundaries

Use the existing local operator and tenant/project/property scope for synthetic quote, agreement, invoice, receipt, plan and scope records. Explicit activation starts a seven-day fixture window only after full payment and separate scope valid for the whole window. Scope binds the existing offline QEMU GET journey, its expected behavior and optional fixture credential reference. A trusted resolver must confirm any supplied reference. No credential value is passed to the runner.

Keep the fixture seed's zero customer-requested runs. One internal verification per pilot is reserved with the scoped operator job and uses the existing I02 sandbox, network controls and usage budget. The generic repeat path cannot run a pilot audit. Revocation and expiry deny dispatch and access and cancel active work. The in-process customer-view contract requires a trusted scoped caller and the exact current approved report from the pilot verification. No new public route, billing integration or paid pricing values.

Record measured host time and retained evidence bytes separately from fixture-entered operator effort. Treat the structured catalog, real payment and legal readiness, signed written authority, production credential storage, identity, publication, and verified security and cost ceilings as paid pilot release gates. I10 owns independent retest and closeout, I11 owns durable scheduling and restore, and I12 owns recurring portal and entitlement controls.

## D083 — I09 final local security review

Require each fixture receipt submission to identify the recorded invoice. The quote and invoice remain immutable. Replaying the same receipt against that invoice with the same amount is idempotent. Conflicting amounts, mismatched invoices, reuse on another invoice and totals above the quote are rejected. Payment reconciliation conveys no scope authority.

Persist the last observed time by fixture scope in the local operator ledger so restarting against that ledger cannot undo observed expiry. Use the existing operator transaction to serialize pilot evidence completion and customer-view permission checks against persisted revocation and cancellation. Require a verified owned job for the approved report view. Keep the pilot binding with the evidence so standalone and operator repeat paths both deny pilot audits. The local standalone command also checks the operator reservation for pre-marker fixture audits.

Preserve D082's commercial, legal, tax, isolation and hosted R2 gates. Provider receipts, reversals, disputes, credits and scheduled monitoring require separate approved scope and evidence. Restore of pilot state must reconcile expiry and revocations before reopening access under I11.

## D084 — I10 scoped fixture retest and closeout

D082 and D083 continue to govern commercial activation and the fixture boundary. A pilot may explicitly reserve one corroboration of its original candidate. A post-fix retest is a fresh audit bound to one exact approved I05 report digest, confirmed assertion, and current written fixture scope. Neither operation consumes a customer entitlement. Reuse the operator queue, usage cap, and offline QEMU containment for every run. Generic operator and standalone repeats remain unavailable for pilot audits.

The fixed fixture changes the served details and image responses while retaining the same routes, requests, target allowlist and sandbox. Compare the exact assertion and verify browser, viewport, guest image, fixture and policy configuration match. An incomplete or incompatible run is inconclusive. A repeated failure after a verified pass reopens the issue. An operator must approve the exact closeout digest before the pilot is closed.

Closing disables pilot execution and viewer access and drops its local credential reference. Expiry and emergency revocation also drop the reference on the local path. Store the immutable scoped closeout, and permit operator Markdown and JSON export only while the original export approval and referenced evidence still validate. No customer closeout endpoint or new access grant is issued. Emergency revocation remains available when a closeout lacks an approved source. Actual credential rotation, scheduled cleanup, backup reconciliation, hosted access, and approved commercial scope remain release gates.

## D085 — I10 final fixture review

Keep exact guest fingerprints and full serial marker validation mandatory. The successful three-guest acceptance run verifies reproducibility across the baseline, corroboration and fixed build. The guest regression requires one write per serial record. The final review adds explicit closeout coverage for operator cancellation. Interrupted or incompatible runs carry no resolution claim.

Preserve the D084 release gates. I11 may begin as separate fixture-local work. Before hosted or recurring use, verify durable recovery, retention and backup reconciliation, including preservation of revocation and expiry.

## D086 — I11 bounded fixture rehearsal

After D085, rehearse one immutable synthetic term per isolated SQLite queue. A server-supplied authority must separately allow observation, review and fixture delivery. The seeded catalog still disables browser execution and has zero requested units. A daily local NAV-02 slot evaluates supplied synthetic evidence using the existing check engine. No implicit pilot cadence, browser worker, customer channel or paid entitlement is created.

Use the job itself as the work outbox. A queued row holds one attempt unit. An immediate transaction exchanges it for a durable attempt at claim. A crashed worker can consume that unit even if no result arrives. A retry uses a new internal unit and fence but retains the original slot. This trades some fixture capacity for a hard upper bound across restarts. Only this read-only check may retry after lease loss. A delivery with unknown acceptance stops for review.

Pause is terminal for this revision. Recovery drills use disposable, quiesced synthetic copies. Without current independent authorization and deletion records, invalidate every restored pilot, grant, publication and outstanding delivery, withhold artifacts and keep ambiguous host time reserved. Never promote these copies. Hosted recovery, external confirmation of revocations and actual commercial limits remain gated.

## D087 — I11 final fixture review

Use the newest retained prior candidate when corroborating a current incident. Keep its original slot and event history after evidence expires. Link recurrence to the resolved incident. Suppression and dismissal cancel pending incident alerts in the same transaction as the review action.

The restore drill reopens the quarantined queue with permissive fixture authority and submits a ticket captured before restoration. The persisted stop and invalidated lease must prevent completion, fresh claims and queued delivery. Keep D086's conservative handling of restored usage and publication. I12 depends on accepted fixture I11 evidence and separate scope authorization. Hosted recurring operation remains subject to the blocker map.
