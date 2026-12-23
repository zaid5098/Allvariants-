# 33 — Founder / Super Admin Panel

Status: Proposed implementation specification; not evidence of implemented features.
Owner: Platform founder. Scope: private platform administration, distinct from internal prospect/audit/demo operations and client-facing portals.

## 1. Purpose and boundary

Provide one private, convenient control center for operating the SaaS without routine database edits or code changes. Reuse the existing application shell, design tokens, authorization, data models, job infrastructure and operational services. Do not build a second application or duplicate the internal dashboard unless an accepted architecture requires it. Internal operators manage their assigned business workflows; platform administrators manage platform-wide configuration and exceptions; clients manage only their own permitted resources. A platform administrator does not automatically receive unrestricted access to customer content.

This proposal supplements [P23](23_INTERNAL_DASHBOARD.md), [P24](24_CLIENT_PORTAL.md), [P25](25_DEMO_EXPERIENCE.md) and the applicable commercial, legal, security and operational specifications. [P31](../engineering/31_IMPLEMENTATION_PLAN.md#founder-administration-follow-on) sets sequence and gates, and [P32](../engineering/32_CODEX_PROMPTS.md#founder-administration-follow-on) provides the execution brief. Use the [active route](../../context/TASK_ROUTES.md#founder-administration-p33). Module priorities describe the needs of enabled capabilities. Current commercial delivery uses manual invoices and explicit activation under D049–D051.

## 2. Navigation and interaction

- Overview; Work queue; Customers & workspaces; Websites; Engine operations; Demos & reports; Plans & billing; Usage & costs; Support; Security & compliance; System health; Settings & audit history.
- Persistent search across permitted customer/workspace/site/job/reference IDs; no search across private content by default. Breadcrumbs, filter chips, saved views where useful, date ranges, stable pagination and URL-restorable filters. Keyboard navigation and accessible labels.
- Every list supports relevant filters, sortable columns, status, owner and last activity. Detail screens use tabs (overview, usage, activity, settings, issues) and context-specific actions. Link to canonical internal-dashboard workflow instead of reproducing its forms.
- Overview defaults to exceptions requiring action; provide drill-down from every metric and explicit empty/loading/stale/error states. No fabricated metrics or nonfunctional buttons. Use the existing design system, responsive layouts, readable tables and restrained visual effects. Clearly distinguish production, staging and synthetic demo environments.
- Action preview states the target, effect, impact, reason, and whether reversible. Dangerous controls require recent re-authentication and explicit confirmation. Show actual server result with request ID; no false success. Bulk actions are previewed, bounded, idempotent and limited to safe supported operations.

## 3. Modules and controls

| Module | Information and workflows | Priority / dependency |
| --- | --- | --- |
| Founder overview | Active customers/workspaces/sites; pipeline and conversion when data exists; operational backlog; failed jobs; usage and cost alerts; revenue/refunds only if integrated; recent admin changes; incident status. | P0 operational metrics; revenue P1 when billing is live |
| Unified work queue | Failed/retryable jobs, customer issues, pending approvals, commercial exceptions, expiring demos, overdue verification, incident tasks; severity, assignment, next action, history. Deduplicate repeated alerts. | P0 for enabled services |
| Customers & workspaces | Search, lifecycle state, owners/memberships, plan, usage, site counts, last activity, contact metadata, consent state where permitted; invite/resend/revoke invitations if supported, suspend/reactivate with defined impact and reason; controlled deletion request workflow. | P0 basic; advanced team controls P1 |
| Websites | Tenant/site linkage, verified ownership status, scan/monitoring state, last verified result, next run, latest report, warnings, permissions and integration status; approved pause/resume or bounded retry. Never bypass verification. | P0 for enabled website functionality |
| Engine operations | Inspect prospect, website intelligence, audit, evidence, scoring, demo and monitoring job status as each engine is delivered. Show stage, attempt count, safe failure category, queue age, duration, provider, cost estimate and trace ID. Retry only idempotent/retryable operations; cancel queued jobs and pause approved schedules. Show evidence freshness and review state; do not directly edit scores to conceal failures. | P0 for currently implemented engines only |
| Demos & reports | Track demo lifecycle, preview/share status, expiration, approval, generated reports, version, verification and export status. Link to existing creation and editing workflows; revoke shares, regenerate when safe and supported, distinguish draft/approved/published. | P0 when demo/report engines exist |
| Plans & entitlements | Read canonical plan matrix and actual customer entitlements, limits, trial state and expiry. Preview versioned plan changes; authorized time-bounded overrides require reason, limits and audit history. No silent unlimited accounts. | P0 read/control basics when entitlements exist; P1 plan editor |
| Billing & commercial | Provider-linked subscriptions, payment/refund state, invoices, disputes, manual commercial cases and reconciliation differences; no card data. Use provider-authoritative events, explicit approval, idempotency and reconciled outcomes. Manual credits/adjustments use ledger records, not overwritten balances. | P1 after billing integration; manual workflow if approved |
| Usage, AI & costs | Actual metered usage by period and workspace, scans/jobs/AI or other enabled resources; quotas, caps, remaining allowance, estimated vs invoiced costs, provider/model breakdown where available, error rates. Safe global pause for optional AI or expensive jobs; cap changes bounded and validated. No raw prompts/customer payloads by default. | P0 basic usage and safety caps; P1 detailed economics |
| Support | Search by reference/customer, case status, notes, linked issues, communication history if approved, redacted diagnostic bundle, resolution records. Prefer permission-scoped support views over impersonation; no outbound messages without approved capability and explicit send. | P0 case tracking; P1 advanced support tooling |
| Security, privacy & legal | Account access and role assignments, security events, verified consent/version records where implemented, privacy request status, retention policy status, abuse flags, incident records, legal readiness/launch gates. Data export/deletion via verified request and audited workflow. | P0 access/audit and launch-critical controls; P1 automation |
| System health & integrations | Service/environment status, queue depth/age, failed deliveries, scheduled jobs, API latency/error rate, provider health, last backup/recovery test evidence if available, release version, incidents and runbook links. Redacted logs only. | P0 essential health; P1 deeper diagnostics |
| Platform settings | Versioned allowlisted feature flags, safe configuration defaults, bounded runtime limits, global pause controls, approved notification/template settings with preview and versioning if supported. Secrets are never shown or edited here; use approved secret store. No arbitrary SQL, shell commands, raw environment editor or deployment button. | P0 essential flags and caps; P1 controlled settings UI |
| Admin audit & reports | Search and export permitted admin action records, operational summaries, billing reconciliation reports when available; actor, target, outcome, timestamp, reason, correlation ID. Limit exports and protect access. | P0 audit; P1 richer reports |

P0 means required for safe operation of an enabled feature, not an instruction to implement all engines before launch. P1 means after corresponding backend capabilities and accepted roadmap. P2 options: delegated operations roles, alert routing, scheduled reporting, richer cohort analytics, configurable workflows, multi-person approval and carefully governed support access. Do not implement speculative automation prematurely.

## 4. Roles and permissions

Proposed capability model, to map onto existing accepted authorization architecture:

| Role | Scope |
| --- | --- |
| Founder / platform owner | Platform oversight, approve high-impact changes, grant narrowly scoped admin capabilities under secure process; no automatic unrestricted content access |
| Operations admin | Operational jobs, permitted customer metadata, bounded retries and incident work |
| Support admin | Assigned cases and redacted diagnostic metadata; no finance or security administration |
| Finance admin | Billing, reconciliation and approved commercial adjustments; no private customer content |
| Security/compliance admin | Access review, incidents, verified privacy requests, security audit; no commercial overrides by default |
| Read-only auditor | Explicitly permitted records, no mutations; restricted export capability |

Start with the founder and minimum necessary roles only; keep role separation extensible. Enforce capabilities on server endpoints and data access, not just hidden navigation. Deny by default; verify resource scopes, environment and current permissions for each request. No public admin registration or client-side elevation. Bootstrap the initial owner through an approved, audited administrative process. Require MFA for privileged accounts where supported and verify it before production access. Restrict sensitive actions to recent reauthentication, provide revocation and session expiry, and ensure normal customer permissions cannot grant platform privileges.

## 5. High-impact operations

- Suspend workspace/site: preview service impact, affected jobs and customer-visible state; preserve data and history; define restoration behavior and notifications. Do not silently cancel billing or delete data.
- Retry/cancel job: validate ownership/state, use existing idempotency and concurrency controls, preserve original attempts, respect rate limits and budget. Do not replay non-idempotent external side effects blindly.
- Plan/limit override: preview before/after, effective and expiration dates, reason and approved maximum; validate server-side and record an immutable event; revert through a new event.
- Refund/credit: use provider-supported and approved workflow only; confirm amount/currency and source transaction; reconcile asynchronous result; prevent duplicate action.
- Global pause: show affected features and environments; preserve read/access paths where safe, stop new affected work and define treatment of in-flight jobs; confirm rollback and audit.
- Data export/deletion: verify identity, scope, legal retention and dependencies; use asynchronous workflow with access-controlled expiring artifacts and audit. No arbitrary hard-delete button.
- Support access: minimize content; if future impersonation is explicitly approved, use scoped/time-limited access, visible indicator, reason and audit; prohibit password, payment and role changes. Default is no impersonation.

## 6. Implementation contracts and data handling

Inspect and reuse existing schemas, API conventions and authorization services. Add only missing structures through reviewed additive migrations. Logical records may include admin role grants, audit events, work items, configuration versions, entitlement overrides, incident references and action requests; these are not mandated new tables if equivalent records exist. Never duplicate billing or usage sources of truth.

Every mutation: authenticate → authorize capability and resource/environment → validate input and state → preview/confirm when needed → enforce idempotency/concurrency → call canonical domain service → record audit outcome → return typed status and safe request ID. Audit records contain actor, capability, target, time, reason, request/correlation ID, safe before/after metadata and outcome; append-only to normal application roles. Redact secrets, tokens, private payloads and unnecessary personal information; apply retention and access controls. Failed and denied sensitive actions should be recorded safely. Do not claim audit tamper-proofness without verification.

List APIs use bounded pagination, allowlisted filters/sorts and permission-scoped aggregation. Exports must use the same authorization, sanitize spreadsheet cells, limit volume and expire links. Dashboard metric definitions include numerator/denominator, time window, time zone, currency, source, freshness and exclusions (especially synthetic demo data). Show unavailable values as unavailable, not zero. Revenue/cost calculations must distinguish estimates from actuals. No new paid dependencies without founder approval.

## 7. Acceptance tests / launch gates

- Unauthenticated and ordinary customer users cannot access admin screens, routes, APIs, exports or data; test direct requests, guessed IDs and cross-tenant access.
- Each delegated role is denied prohibited actions; permission revocation and expired sessions take effect. Verify privileged MFA/step-up where required and owner bootstrap/recovery process.
- Workspace suspension/reinstatement preserves data and obeys defined service state; retries and provider events are idempotent; quotas and caps remain enforced under concurrency.
- A failed mutation does not show success. Sensitive actions have audit records; audit access and export redaction are tested; no secrets in logs or client bundles.
- Verify safe configuration rollback, global pause behavior and handling of in-flight work. Test failed jobs, empty datasets, stale metrics, missing provider data and degraded services.
- Verify accessible navigation, keyboard/focus behavior, desktop and mobile layouts, pagination and filters; test real seeded data in an isolated environment. Synthetic demo data stays out of production business metrics.
- Document operational runbooks, recovery/backup evidence, support and escalation path, and any unavailable features. Run actual applicable lint, typecheck, build, unit, integration and end-to-end checks. Report failures honestly. Never mark production ready without evidence.

## 8. Codex task routing

Use the P32 founder administration follow-on brief for execution and P31 for dependencies. Reconciliation of the documentation is complete pending review. The first authorized slice is a founder-only read view in the existing shell after I06. The module and acceptance tables govern any later capabilities when their owning services are enabled and separately approved.

## 9. Documentation integration checklist

- Confirm actual repository paths, canonical handoff, accepted decisions and existing admin coverage before merging this proposal.
- Register this file in the context index and route admin tasks to this spec plus the relevant domain/security specs. Add the scoped task to the implementation plan and Codex prompts without duplicating the full specification.
- Update internal dashboard and architecture/route references only where necessary to clarify role boundaries. Reuse canonical commercial, legal, usage and security requirements. Record acceptance or any scope change in existing decisions; handoff and progress reflect real status.
- Keep this as one supplemental specification, not a parallel master context or another competing handoff.
