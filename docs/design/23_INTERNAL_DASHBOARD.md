# P23 — Internal operations and acquisition workspace

**Checkpoint 09 | Draft functional UX, visual direction deferred**

Owns operator interaction and minimum screens, not execution rules. Follow P02 AV-A01–A14, AV-B01–B08, AV-C01–C10, P06–P12, P18 contracts, P22 UI states and P27 security. P05 release gates determine availability. Start with one operator and a local fixture slice; multi-operator/hosted access must be verified before exposure. Internal owner and assigned operator roles are distinct; assignment and elevated capability must come from server, not a browser preference.

P23 owns assigned operator workflows and existing owner-only operational controls. [P33](33_SUPER_ADMIN_PANEL.md) proposes a gated platform-level view using the same shell and canonical services. Tenant self-service remains in P24.

## 1. Proposed screen map

These are navigation concepts and provisional web paths, not new API routes. Existing P18 endpoints remain canonical. Add missing query/mutation contracts with review before implementation, rather than mock endpoints or a direct DB shortcut.

| Screen | Route concept | Release | Contents / primary task |
|---|---|---|---|
| Work queue | /ops | R1/R2 | actionable review and running/failed jobs, budget and policy blockers, quick links |
| Prospects | /ops/prospects | R1 | create, filter, dedup, open account, export only authorized internal view if needed |
| Prospect workspace | /ops/prospects/:id | R1/R2 | provenance, fit, target, scope, inspections, audit history, outreach |
| Run detail | /ops/jobs/:id | R1 | progress, outcomes, attempts, coverage, cancel |
| Audit detail | /ops/audits/:id | R1 | plan, check results, candidate findings, limitations and review queue |
| Evidence review | /ops/findings/:id | R1/R2 | compare attempts, safe evidence, redaction, disposition, packet |
| Demo workspace | /ops/snapshots/:id | R1/R2 | draft, preview, approval, grant, revocation, offer and outreach readiness |
| Accounts/projects | /ops/accounts | R3 | agreement, property, scope, plan, users, expiry, onboarding |
| Monitoring operations | /ops/monitoring | R3/R4 | schedule, degraded coverage, incident review, retest, alerts |
| Service controls | /ops/settings | R2/R4 | execution pause, budgets, provider readiness and controlled settings |

R1 navigation need not show nonimplemented modules; label planned capabilities in internal roadmap only, not fake clickable tabs. No live counts unless source exists. A local CLI may precede UI and share same domain contracts. Initial work queue can derive from actual lists with minimal server queries; later operational aggregation explicitly specified and measured.

## 2. Work queue and prospect list

Default queue is what needs action: failed or blocked jobs, unreviewed candidates, pending demo approvals and expiring grants where supported. For each show record ID, name/host, current state, last updated time, next permissible action. No global health score. Distinguish no open work from unavailable queue. Show capacity/remaining budget only from authoritative meter, actual paused status, degraded provider and last successful fetch. Avoid exposing provider credentials. Sort by explicit user-selected criteria; default review queue oldest pending first with severity as secondary only after established severity. Fit sorting applies to prospects, not to authorization.

Prospect list fields: company/domain, cohort, fit band, evidence confidence/unknowns, source freshness, workflow stage, permission/scope status, last activity and suppression. Filters on stage, cohort, fit and review readiness; scope is a separate field. Use cursor stable sort with ID tie-breaker; no bulk execution, outreach or publishing. Create/import: require normalized domain, permitted source reference and minimally required company metadata. Show duplicate candidate with existing record and reasons; explicit merge with audit and conflict handling. No invented contacts, hidden scraping or automatically accepted platform detection. Source URL/notes not automatically executable. Suppression is enforced server-side before outreach events; display already suppressed, not editable away casually.

## 3. Prospect workspace and safe execution

Header: identity, canonical host, source and last observation; show separate commercial qualification, technical opportunity and authorization badges. Tabs or sections: summary, source/qualification revisions, properties/scope, inspection/audit history, findings, demos and manual outreach. Keep local fixture banner prominent. Qualification form uses P06 fields with unknown and source references; persist revision and rationale; no score can override denied scope.

Execution sequence:

1. Select eligible property and purpose (fixture vs permitted public vs authorized). Scope panel displays allowed origins/actions/profiles, authority/source, expiry, current shared budget, safety readiness. Do not conflate publicly reachable with permission.
2. Review check plan/applicability and estimated resources (clearly estimate). Freeze versioned scope and budget before submit. Unknown or blocked required controls disable action and show reason, not an override button. Interactive/auth/transaction/security checks unavailable in public mode.
3. Submit through P18 inspection/audit endpoint with stable idempotency key. Display accepted job ID and queued state; duplicate submit returns existing job. No additional execution from reload/polling. A change of scope/check plan requires a fresh explicit request.
4. Run detail polls approved status with bounded cadence/backoff; no client-held runner secret. Display attempts vs logical run, progress as actual completed/expected counts if known, timestamps and reason-coded gaps. Cancel stops via durable request; distinguish cancellation requested from completed. If cancellation races completion, show authoritative result and any incomplete cleanup.
5. Audit detail separates candidate defects, valid passes, observations, blocked, skipped, inconclusive, infra errors and coverage. Link to repeat/review; don't automatically turn failures into external issues. No fake status after timeout or quota. Review remains possible for completed safe evidence even if provider unavailable, subject to current authorization.

## 4. Evidence review and prioritization

Review workspace displays original/repeat observations, environment/check revision, expected/actual, scope, reproducible safe steps, timestamps, evidence integrity and redaction state. Show distinct transport vs site failure; confidence, technical severity and conditional business relevance separate. Operator may label inconclusive, false positive, observation, or approve verified revision only if P09 requirements met. P09 canonical states and P10 thresholds apply, not UI-created enums. Reason required for manual review and change; source revisions visible. Raw sensitive artifacts only if authorized internal policy permits, never in external projection; prefer redacted preview. Missing evidence cannot be replaced by AI suggestion.

Repeat action explains shared budget, exact assertion/environment and scope. New evidence does not silently mutate a published claim. If correction required, create revised finding, revoke dependent views per P11/P27, notify as agreed and log rationale. Show packet preview based on approved revision, Markdown/JSON only initially, separate observations and hypotheses. Copy/download success is local actual action; no pretend agent execution. Export does not close an incident. Show expired artifact and retained summary separately.

## 5. Demo and outreach workflow

Select approved findings + scope/coverage and proposed journey profile. System renders safe snapshot; preview mode clearly says draft and excludes internal fields even though opened by operator. Compare revision diff, check claim/evidence linkage, actual vs proposed labels, audience and safe offer. Offer uses approved quote/catalog, no automatic founding eligibility or private Starter disclosure. Reviewer confirms scope, redaction, facts, limitations and recipient access mode. Approve exact revision then separately publish grant; no one-step scan-and-send. P18 grant creation returns secret link only once; display copy with warning and no raw token in logs; subsequent view shows grant metadata. Expiry default seven days, max catalog fourteen, shorter retention wins. Revoke effect includes assets and derived session; show completion only after response. Generate fresh grant if appropriate; do not silently renew old link. Export limitations noted.

Outreach area records manual reviewed message reference, approved snapshot/grant reference, recipient role/source, sent time if actually sent, reply/outcome and suppression. No send button, no fake sent status and no tracking pixel. Mark delivered only with genuine evidence; separate bounced/non-response. Follow-up due can be recorded manually; no background outreach promised. If no genuine material finding, show honest result and alternative approved workflow; no pressure to force a demo.

## 6. Later client operations and control plane

Account detail: effective contract/version, approved properties, authority, expiry, journey definitions, credential presence (never values), user assignments, plan usage and restrictions. Onboard via approved steps with state and remaining blockers. Operator can request versioned change, pause/revoke scope, review access and manage scoped runs only through domain policy. Pilot activation requires scope, payment/terms and readiness as P05; no UI-only activation toggle. Renewal/downgrade/offboarding show effective dates, affected schedules, access and retention; confirm with owner. Don't create a billing system before required.

Monitoring work queue: missed/delayed/blocked/inconclusive counts, open verified incidents and retest requests, delivery failures, operator workload. Incident detail shows lifecycle P12; manual acknowledgement, investigation, fix reported and retest request are explicit distinct actions. No auto-close on passing sample. Notification suppression reason/expiry doesn't hide defect or coverage. Provider/budget controls owner-only; emergency pause server-enforced and visible, no bypass. Cost display distinguishes logical runs vs attempts vs measured provider usage, actual vs estimates, currency/period. P29/P30 will detail recovery and runbooks; UI shows actionable failure, never secrets or unsupported uptime.

## 7. Acceptance and scope discipline

| Fixture / scenario | Expected interaction | Trace |
|---|---|---|
| Duplicate prospect and unknown fit | explicit merge review, unknown preserved | AV-A01/A02 |
| High fit, denied scope | cannot execute even direct API; reason shown | AV-A03 / N01 |
| Job accepted, reload/cancel/retry | same logical record, actual state, no double run | AV-A05/A06 / N05 |
| Partial audit and provider error | coverage gaps visible, no false defect/pass | AV-A06/A13 |
| Approved vs candidate evidence | only approved revision exported/published | AV-A07/A09/A11 |
| Revoked demo/expired artifact | no access to stale data; real neutral response | AV-A10 / N02 |
| Suppressed contact | manual workflow blocked, no send automation | AV-A12 |
| AI disabled | full local slice works | AV-A14 |
| Agency tenant/account switch | no stale or cross-project payload | AV-C06 / N02 |

Test actual API contracts, keyboard/zoom and all P22 states. Record time from fixture import to approved snapshot, review minutes and operator errors; optimize observed bottlenecks before advanced dashboards. No UI, routes, permissions or integrations implemented here.
