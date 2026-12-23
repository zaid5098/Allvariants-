# Allvariant — Codex implementation prompts (P32)

**V16 | Milestone index and launchers.** Use the current handoff and progress record for milestone status. P31 owns sequence and acceptance, P02 owns requirements, and AGENTS and current decisions govern boundaries.

## Detailed task files

The [I00 master prompt](../../prompts/I00_MASTER.md) is available. The shared master contract and I01–I13 master prompts are missing from the checkout. Use the shared completion contract below and the matching brief. Check missing details during review before authorizing a later unit. Paths in launchers are relative to the repository root.

## How to use

Open the extracted private workspace in Codex, at its root. Review current HANDOFF.md and AGENTS.md. Do not replace an existing repository blindly. Start with I00 only; after reviewing its evidence, approve the next unit separately. Paste the short launcher below, replacing I00 only when the current handoff supports that unit. The model can read the relevant prompt section itself; no need to paste the entire knowledge base. If a unit exceeds the session budget, split it into independently verified substeps, record the exact remaining work, and resume that unit instead of advancing. Existing credits and actual tool availability are checked at I00; no assumption of a particular plan, context size or model.

### First launcher (copy into Codex after reviewing this checkpoint)

```text
Work in this private Allvariant workspace. Read AGENTS.md, context/HANDOFF.md and the current checkpoint in context/MASTER_CONTEXT.md. Read the P32 I00 brief and shared completion contract, plus prompts/I00_MASTER.md. Execute only I00 using the I00 route in context/TASK_ROUTES.md. This is a read-only environment and repository preflight except for continuity-document updates. Do not install dependencies, initialize Git, create source code, access live targets, spend, push or deploy. Record actual findings, missing prerequisites and the next safe action in context/PROGRESS.md and context/HANDOFF.md. Stop for my review before I01.
```

### Resume launcher

```text
Resume the active authorized Allvariant unit, not a new milestone. Read AGENTS.md, current context/HANDOFF.md, the matching P32 section, P32 shared completion contract, available matching master prompt and relevant task route. Inspect the actual diff and previously recorded test evidence; do not redo verified work unnecessarily. Re-run checks affected by changes. If the unit is blocked, preserve the blocker and report a safe next action; do not bypass gates. Update the handoff and progress, then stop for review.
```

### Shared completion contract (applies to every unit)

Before changes, inspect actual state, verify dependencies and current authorization. Use only the relevant specification sections and AV requirements; no fabricated code, tests or claims. Keep deterministic baseline, least privilege, no new spend, no external actions without specific approval, no destructive commands and no customer data in Git. For each unit record scope, changed files, actual commands/exit status, skipped checks/reasons, requirement evidence, limitations, decisions, and exact next action. Use `context/SESSION_CHECKPOINT_TEMPLATE.md` when a resumable record is needed. Unit status is NOT_STARTED, IN_PROGRESS, BLOCKED, IMPLEMENTED_UNVERIFIED, VERIFIED_AWAITING_REVIEW, or ACCEPTED (founder review recorded). Never infer acceptance from a ZIP or an agent's statement. Use real commands discovered from the repo, not imagined scripts. Product tests do not exist until I01. No auto-progression. If task conflicts with P27/P28 or actual scope, stop the affected operation. Explain one practical engineering decision to the founder.

## Milestone prompts

### I00 — Preflight and private workspace

**Release:** R0  
**Prerequisite:** None; founder must explicitly authorize I00  
**Read:** P19/P21/P31; root configuration; shared instructions and applicable P27/P28.  
**Requirement trace:** AV-N12 (minimum; confirm full mapping in P02/P31).

**Task to execute:** Inspect actual working directory, Git state (if any), OS/architecture, available RAM/disk and installed Git, Node and pnpm versions. Check browser/isolation prerequisites without downloading anything; ask the founder for missing quota or spend information only when needed. Identify existing files and conflicts before suggesting scaffold. Record candidate supported toolchain and approval needs; no actual secret values.

**Acceptance evidence:** Report actual commands and statuses, private workspace path (redacted if necessary), missing tooling, compatible isolation options and what requires approval. No installs, remote repository, Git initialization or source changes in this unit. Only update continuity docs.

**Stop boundary:** Missing runtime, unknown ownership or dirty workspace: preserve files and record a blocked preflight; do not silently select a different directory.

**Founder learning:** Why pinned toolchains and private repositories matter. Finish with the shared completion contract and stop for review.

### I01 — Minimal executable workspace

**Release:** R1  
**Prerequisite:** I00 reviewed; local setup and any necessary install explicitly approved  
**Read:** P17–P19/P28; K03; record missing catalog; shared instructions and applicable P27/P28.
**Requirement trace:** AV-N07/N12 (minimum; confirm full mapping in P02/P31).

**Task to execute:** Select verified compatible versions from I00; pin package manager/runtime, create minimal TypeScript workspace and lockfile, config validation, domain contracts, SQLite migration and synthetic seed, CLI entrypoint and local test/lint/typecheck/build commands. Implement fail-closed config; separate fixtures from runtime data. Add a minimal least-privilege CI recipe only if useful; no remote activation.

**Acceptance evidence:** Demonstrate clean local install/build and migration on disposable DB; tests reject invalid env, missing scope and incompatible catalog values, preserve schema invariants; no secrets or real data tracked. Record actual commands, version pins and exit codes.

**Stop boundary:** Stop before install if network/dependency permissions are absent. Do not claim compatibility from a generated manifest or mock CI.

**Founder learning:** Schema constraints, dependency boundaries and reproducible builds. Finish with the shared completion contract and stop for review.

### I02 — Fixture-only isolated execution policy

**Release:** R1  
**Prerequisite:** I01 accepted; isolated local topology approved  
**Read:** P07/P08/P16/P21/P27/P28; shared instructions and applicable P27/P28.  
**Requirement trace:** AV-A03/N01/N04 (minimum; confirm full mapping in P02/P31).

**Task to execute:** Implement fixture scope records, allowed actions/URLs, policy and budget checks, isolated worker lifecycle, cancellation and network-level egress enforcement. Deny by default; validate redirects and destinations at connection boundary. Use a dedicated fixture topology; explicitly deny access to host services, metadata and unrelated networks. Budget reservations are atomic; release or reconcile on termination.

**Acceptance evidence:** Owned fixture succeeds; controlled denied destination/redirect, disallowed action, expired scope, concurrent quota and timeout tests fail closed. Verify actual isolation independently of Playwright interception. Logs do not expose tokens.

**Stop boundary:** If independent containment cannot be demonstrated, keep browser execution disabled; do not replace with a permissive mock and mark it verified.

**Founder learning:** Trust boundaries and resource reservations. Finish with the shared completion contract and stop for review.

### I03 — Website intelligence and first check registry

**Release:** R1  
**Prerequisite:** I02 accepted  
**Read:** P06–P08/P28; shared instructions and applicable P27/P28.  
**Requirement trace:** AV-A01/A02/A04–A06/A13 (minimum; confirm full mapping in P02/P31).

**Task to execute:** Implement manual synthetic prospect import, canonicalization and deduplication, bounded website map and browser observations, versioned registry with a small deterministic subset: internal navigation, required asset and reproducible layout obstruction. Capture expected versus observed conditions, not unbounded crawling. Use healthy and defective fixtures plus expected redirect, intentionally hidden element, challenge/timeout and policy denial.

**Acceptance evidence:** Tests distinguish genuine seeded failures from expected behavior, blocked coverage and runner errors. Capture actual fixture revision and run metrics. All requests remain in allowed fixture topology; no invented results or external contacts.

**Stop boundary:** If a check is ambiguous, return inconclusive; do not broaden scope or publish candidate defects.

**Founder learning:** Assertions, locator stability and failure taxonomy. Finish with the shared completion contract and stop for review.

### I04 — Evidence, review and impact

**Release:** R1  
**Prerequisite:** I03 accepted  
**Read:** P09/P10/P17/P27/P28; shared instructions and applicable P27/P28.  
**Requirement trace:** AV-A07/A08/N03 (minimum; confirm full mapping in P02/P31).

**Task to execute:** Persist attempt records and artifact manifest with integrity hashes, provenance and restricted storage. Add repeat/corroboration workflow and explicit operator review; implement evidence redaction and separate severity, confidence and commercial relevance. Distinguish verified, rejected, inconclusive and blocked cases. No financial-loss estimates or unsupported root cause.

**Acceptance evidence:** Reproduce seeded failure under comparable conditions; verify expected success and transient failure handling; synthetic secret canary is removed from every export/log projection; stale review invalidated by new revision; missing or corrupt evidence cannot be approved.

**Stop boundary:** Unsafe evidence stays private and cannot enter reports; unresolved candidates cannot become findings.

**Founder learning:** Evidence integrity, uncertainty and false positives. Finish with the shared completion contract and stop for review.

### I05 — Local demo and agent-ready issue package

**Release:** R1  
**Prerequisite:** I04 accepted  
**Read:** P11/P25/P26; agent handoff; P13/P15; shared instructions and applicable P27/P28.  
**Requirement trace:** AV-A09/A11/A13/A14 (minimum; confirm full mapping in P02/P31).

**Task to execute:** Generate immutable approved fixture report projection and portable Markdown/JSON issue packets with observation, expected behavior, environment, reproduction, evidence references, limitations and acceptance criteria. Use a reusable deterministic template, accessible local HTML preview and synthetic labels. No external publish, model calls or agent actions.

**Acceptance evidence:** Report and packet use same reviewed revision; healthy fixture shows no invented finding; blocked checks appear as coverage gaps. Reject unreviewed revisions, unsafe HTML/links and redaction canaries. Verify no model credentials needed.

**Stop boundary:** No public URLs, automatic repository edits, embedded untrusted executable content or guessed root cause.

**Founder learning:** Schema-driven projections and actionable issue handoff. Finish with the shared completion contract and stop for review.

### I06 — Functional acquisition workspace

**Release:** R1/R2  
**Prerequisite:** I05 accepted  
**Read:** P22/P23/P25/P02/P03; shared instructions and applicable P27/P28.  
**Requirement trace:** AV-A01/A07/A09/N06/N09 (minimum; confirm full mapping in P02/P31).

**Task to execute:** Build minimum operator UI and backend routes for synthetic prospect import, run request, evidence review, approval, local preview, issue export, job health and budget. Neutral responsive components; separate styling and domain logic. Use actual server-side policies, not UI-only controls.

**Acceptance evidence:** Complete fixture workflow end-to-end; verify duplicate actions, unauthorized access, error/empty/loading states, keyboard flow and disabled dangerous controls. Refresh preserves state. Record actual screenshots only of fixtures and build/test results.

**Stop boundary:** No final branding, analytics trackers, self-service or external sharing; do not use UI buttons to bypass disabled runner.

**Founder learning:** Accessible interaction states and server-side authority. Finish with the shared completion contract and stop for review.

### I07 — Conditional hosted parity and private sharing

**Release:** R2  
**Prerequisite:** I02/I04/I05 accepted; I06 for full workflow; explicit provider/hosting approval for any external setup  
**Read:** P16–P21/P27–P30/P11/P25; shared instructions and applicable P27/P28.  
**Requirement trace:** AV-A10/N01/N02/N05/N08 (minimum; confirm full mapping in P02/P31).

**Task to execute:** First run local contract tests for adapter parity, environment identity, snapshot grants, revocation, expiry, noindex, secure storage, kill switch and logs. If separately approved, verify candidate runtime with controlled owned targets and independent network containment. Document commercial terms, measured cost and limitations. Provider failure leaves local mode available.

**Acceptance evidence:** Cross-snapshot/tenant access denied, expired/revoked grants rejected, no scan-on-view, redacted output only; verify actual selected runtime isolation, backup/rollback and cost cap before any real public targets. Separate local test results from hosted verification.

**Stop boundary:** Do not create accounts, deploy, spend, expose a public endpoint or scan real third-party sites under this prompt alone. If provider parity fails, mark R2 blocked.

**Founder learning:** Adapter parity and grant-based access. Finish with the shared completion contract and stop for review.

### I08 — Controlled acquisition and outreach readiness

**Release:** R2  
**Prerequisite:** I06/I07 accepted; source, target, legal and outreach gates reviewed; explicit approval per external activity  
**Read:** P06–P11/B06; validation plan; L01–L04; shared instructions and applicable P27/P28.  
**Requirement trace:** AV-A12/A13/N10 (minimum; confirm full mapping in P02/P31).

**Task to execute:** Prepare bounded prospect intake, source and permission records, review queue, truthful private demo and manual outreach/suppression records. Expand checks only after fixture tests. Default to dry run. If founder explicitly approves a named eligible target and verified policy, run only permitted low-impact read-only checks. Prepare draft outreach based on reviewed evidence; no message sending from this task.

**Acceptance evidence:** Record source/authorization basis, approved scope, budgets and actual evidence or honest abstention. Verify suppression, no fabricated finding, recipient preview, and grant revocation. Synthetic reports clearly labeled; actual outreach separately approved and logged if performed later.

**Stop boundary:** No live audit without scope and verified isolation; no form submission, login, transaction or security probing; no scraping or email automation.

**Founder learning:** Buyer qualification versus technical eligibility. Finish with the shared completion contract and stop for review.

### I09 — Scoped paid pilot and commercial controls

**Release:** R3  
**Prerequisite:** I08 accepted; real payment and customer work require separate approved contract, legal and eligibility gates  
**Read:** P12/P17/P18/P27; K02–K06; L01/L02/L04; shared instructions and applicable P27/P28.  
**Requirement trace:** AV-B01–B04/B06 (minimum; confirm full mapping in P02/P31).

**Task to execute:** Implement manual quote and invoice reference/status records, explicit plan assignment, entitlement/usage reservations, independent written testing authorization record with expiry and permitted actions, controlled test-credential references and customer-view/report subset. Simulate all states with fixtures; use secrets manager interface, not plaintext.

**Acceptance evidence:** Payment confirmation cannot authorize a target; revoked/expired scope cannot run even if paid; partial/overdue payment does not auto-activate; quota and tenant tests pass. Actual pilot only after contract, payment path, scope and operational readiness are separately verified.

**Stop boundary:** No PayPal API, checkout, automatic charge/refund, real card details or unapproved customer data.

**Founder learning:** Independent commercial, access and execution states. Finish with the shared completion contract and stop for review.

### I10 — Independent retesting and pilot close

**Release:** R3  
**Prerequisite:** I09 accepted  
**Read:** P09/P12/P26/P28; agent handoff; shared instructions and applicable P27/P28.  
**Requirement trace:** AV-B05/B07/B08 (minimum; confirm full mapping in P02/P31).

**Task to execute:** Implement explicit retest request bound to current authorization and original finding/revision, new run record, verification comparison and closing report. Support unresolved, resolved, inconclusive and reopened states. Implement access/credential revocation, cleanup and expiry for scoped pilot.

**Acceptance evidence:** Controlled fail→fix→pass fixture proves closure; incompatible environment or timeout stays inconclusive; stale/expired grant and unauthorized retest rejected. Verify export includes original evidence and retest lineage without leaking private data.

**Stop boundary:** No automatic code fix, no marking resolved from a developer claim, no real retest outside renewed scope.

**Founder learning:** Independent verification and incident state transitions. Finish with the shared completion contract and stop for review.

### I11 — Durable scheduling and incident operations

**Release:** R4  
**Prerequisite:** I09/I10 accepted; P29/P30 applicable controls  
**Read:** P12/P17/P29/P30; K04/K06; shared instructions and applicable P27/P28.  
**Requirement trace:** AV-C01–C05/C08/N05 (minimum; confirm full mapping in P02/P31).

**Task to execute:** Implement durable occurrence IDs, scheduler/outbox, lease and fencing, retry classification, budget reconciliation, circuit breaker, missed-run coverage and incident grouping. Notifications use local sink by default. Add operational metrics, backup and restore drill on disposable DB.

**Acceptance evidence:** Test timezone/DST, duplicate delivery, crash recovery, stale worker, revoked scope, exhausted budget and alert failure. Confirm missed coverage visible, no false success, no duplicate customer notification, restored state reconciles.

**Stop boundary:** No real cadence or external notifications unless separately approved; never silently retry unauthorized or budget-denied actions.

**Founder learning:** At-least-once delivery, idempotency and recovery. Finish with the shared completion contract and stop for review.

### I12 — Client and agency portal

**Release:** R4  
**Prerequisite:** I11 accepted  
**Read:** P24/P26/P27/P28; K02–K06; shared instructions and applicable P27/P28.  
**Requirement trace:** AV-C06/C07/C09/C10 (minimum; confirm full mapping in P02/P31).

**Task to execute:** Implement secure portal with customer/project membership, permitted report and incident views, agent exports, usage limits, renewal/downgrade and offboarding. Agency downstream access is project-scoped; white-label only where agreed and verified. Keep manual billing workflow and neutral reusable components.

**Acceptance evidence:** Cross-tenant ID substitution, revoked access, expired service, plan limit and downgrade tests; approved artifacts only; keyboard and loading/error states; offboarding and data lifecycle tested. Record actual support workload if measured.

**Stop boundary:** Hide unsupported features; no public self-service signup, auto-renewal or customer data in telemetry.

**Founder learning:** Multi-tenant authorization and entitlement consistency. Finish with the shared completion contract and stop for review.

### I13 — Stabilization and measured expansion

**Release:** R5  
**Prerequisite:** I12 accepted; actual feedback for business conclusions  
**Read:** P05/P15/P28/P29/B05/B07; validation plan; shared instructions and applicable P27/P28.  
**Requirement trace:** Selected AV IDs based on measured issue; do not invent new ones (minimum; confirm full mapping in P02/P31).

**Task to execute:** Review actual delivery data and controlled evaluation results; select one evidenced bottleneck, measure baseline, improve smallest relevant behavior and retest. Compare deterministic workflow and DIY coding-agent baseline only under matched conditions. Present founder-reviewed visual phase or future optional integration proposals separately.

**Acceptance evidence:** Report measured execution cost, false positives, human effort and regression tests; if real client data unavailable mark demand/retention/revenue unmeasured. Record change and rollback path. No model-training claim or unsupported comparison.

**Stop boundary:** Do not build SaaS checkout, autonomous fixes, public MCP/API or training pipeline merely because this stage exists. No new spend without approval.

**Founder learning:** Unit economics, feedback loops and evidence-based prioritization. Finish with the shared completion contract and stop for review.

### Founder administration follow-on

Execute only with separate approval after the I06 fixture workflow has verified. Read [P33](../design/33_SUPER_ADMIN_PANEL.md), the P33 task route and the P31 follow-on gate. Start with a shared-shell, founder-only read view of redacted synthetic platform status and work already supported by existing services. Check direct requests, ordinary/tenant users, revoked access and redaction. Keep tenant and operator workflows in their owners' routes. For a later authorized mutation, first verify the owning service, permissions, audit, idempotency and failure handling. Record actual checks, limitations and remaining gates, then stop for review.

## Review-only and optional work

- Security review: once code exists, use P27's 63-item mapping and actual code evidence; read-only reconnaissance and audit, remediation plan, then explicit founder approval before a separate fix task. No external exploit testing under a code-review instruction. Essential controls are part of each unit, not postponed to this review.
- Visual review: after functional core works, separately gather founder preferences, examples and actual screens. No predetermined branding, palette, typography or motion. Minimum credible and accessible prospect demo before outreach.
- Runtime AI prompts (P14): remain conditional and uncreated. Only introduce a versioned runtime prompt for a specifically justified optional model task with schema, context rights, injection tests, budget, fallback and measured improvement under P13/P15. Do not confuse these task briefs with model prompts inside the application.
- Final documentation and agreements: actual behavior and qualified review where applicable; stage-specific legal gates before outreach, testing, collection or sale. No invented legal/security guarantees.
