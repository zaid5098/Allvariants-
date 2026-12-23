# P24 — Client workspace and service experience

**Checkpoint 09 | Functional draft; aesthetics deferred**

Client experience for managed QA, not a self-service scanner. P02 roles, P12 monitoring, P18 API, K03/catalog entitlements and P27/P28 govern. The portal is a read-first, scope-limited service surface, not an application for running arbitrary code or testing arbitrary URLs. R3 minimum secure delivery can be simpler than the eventual R4 portal. Only advertise features that actually pass release gates.

## 1. Information architecture

| View | Purpose | Minimum information / allowed action |
|---|---|---|
| Account/project selector | Establish context | Only memberships from GET /me and authorized project list; scoped project viewer cannot enumerate portfolio |
| Overview | Understand service status | Approved properties, active coverage period, last valid observation, verified incidents, degraded coverage, next agreed actions |
| Incidents | Prioritize fixes | Approved verified incident list, severity, state, environment, last observation, filters |
| Incident detail | Investigate and resolve | Expected/observed, evidence, limitations, chronology, agent packet, permitted retest request |
| Coverage/journeys | Understand what is monitored | Agreed journey labels, profiles, scope, cadence, recent results and gaps; request change rather than arbitrary edit |
| Reports | Review history | Approved snapshots, period, scope, versions, retention, safe export if allowed |
| Service and usage | Understand plan boundaries | Effective agreement, actual quota usage, renewal/service window, eligible requests; no internal cost or private offers |
| Access and support | Manage authorized access / ask for help | Own membership, support channel, allowed requests; admin only where implemented |

Route paths can follow existing P18 project and tenant IDs (frontend paths distinct from API). Coverage/management views needing new query endpoints must receive explicit API contract additions before implementation. Do not fabricate charts or use operator DTOs as shortcuts. R3 minimum overview, incident/report list and detail, approved packet and a support contact may suffice for scoped pilot if contractual commitments are met. R4 adds scheduled coverage/usage and relevant self-service requests. Settings and billing remain operator-managed if no safe feature exists; no placeholder actions that imply capability.

## 2. Identity and context

Client admin sees only own authorized tenant and assigned properties. Agency admin sees entitled portfolio and permitted project assignment management; project viewer sees only explicitly assigned project, reports and incident data. A project viewer must not receive tenant-wide billing, other project names/counts, invitation lists or internal notes. Prospect grant recipients do not have portal identity. Worker credentials never used for client auth. Authorization, scope and plan are independent; ownership or an entitled feature never confers permission to run a particular action.

On account/project switch clear sensitive query cache and abort in-flight requests; check actor and selected context on response before rendering. Use server-approved list of choices. Direct route load, deep link, report assets, export and request endpoints each authorize. On logout remove client-held sensitive state, stop polling and revoke session where supported; no browser-persistent evidence or credentials. Generic denied/expired view does not disclose resource existence. Revocation while viewing must deny further fetch and invalidate accessible data on refresh, focus or bounded revalidation; already seen/copied data cannot be recalled. No claims of instantaneous removal from offline browser memory.

## 3. Coverage and overview semantics

Show selected time range, project/property, agreed journey/profile set, expected scheduled occurrences, valid completed observations, pass/fail, and gaps broken out by blocked/skipped/missed/inconclusive/canceled/infra. P12 owns counting semantics; counts reconcile with expected scope and don't double-count attempts. If occurrence is not due yet, pending is distinct from missed. If schedule paused or contract expired, show pause/expiry with effective date. Last valid observation is distinct from last attempted run. Explain that synthetic samples are not actual user analytics or all-site health. Use no aggregate 100% health badge; if a ratio is shown state exact denominator and excluded results. No traffic, conversion, revenue or SLA figures without separately supplied reliable data and an approved methodology.

Example fixture (not actual customer): 20 due logical occurrences, 16 valid observations (14 pass, 2 fail), 4 gaps (2 blocked, 1 missed, 1 inconclusive). Valid coverage 16/20 = 80%; sampled pass ratio 14/16 = 87.5%, not uptime. Verified incident count can be lower than failed observations due to deduplication and pending review. No implication of 12.5% of real users affected. Avoid displaying the fixture by default outside explicit simulation.

Overview shows last report time and unresolved incident counts based on approved records; empty states distinguish no verified incidents yet, no observations yet, and access denied. A provider failure must produce a degraded service view, not green reassurance. When data cannot refresh show last valid timestamp and stale warning if still authorized. Timezone from contract or viewer setting displayed clearly; retain UTC reference in details/export.

## 4. Incident and coding-agent workflow

Incident list filters state, severity, journey and approved period. Stable row ID; title and verified timestamp, not raw URL query; separate priority from confidence. Detail shows original and latest verified evidence, timeline, status, conditional business implication, reproduction steps within authorized scope, suggested investigation and limitations. No unreviewed candidates or raw confidential screenshots/traces in client projection. Distinguish open verified, acknowledged/investigating, fix reported, retest pending, verified fixed, still failing and inconclusive according to P12. Do not automatically mark fixed after an isolated passing sample. Dismissal or changed expectation documented separately; corrected report revisions visible as appropriate.

Developer actions: preview approved Markdown or JSON issue context (P11/P18 and handoff addendum), copy/download with version, evidence refs and expiry. Coding-agent compatibility means portable context usable by the customer's chosen tool, not a direct installed integration. No “Send to Claude” or “Fix automatically” button unless implemented and authorized. Unknown root cause labeled hypothesis or omitted, acceptance criteria explicit, no instructions from untrusted page content. Evidence download permissions independent; an agent with an exported packet does not automatically inherit portal credentials or permission to test. Warn that sharing with third-party models is subject to customer's data policies.

Fix reporting: capture reference to reported fix (e.g. deployment/build or customer note) and exact incident; do not assume it deployed. Request retest via allowed P18 endpoint and server checks. If plan/mode only permits managed review, show request received, not running. If accepted for execution, display queued state, eligible request consumption and policy; retries not extra logical usage. Original assertion and relevant environment must be tested; changed scope or inaccessible target yields blocked/inconclusive. Show before/after separately with approved review and timestamps. No repo access or automatic remediation in current scope. When evidence retention expires, preserve permitted summary and explain why exact artifact unavailable.

## 5. Entitlements, onboarding and requests

Display effective plan version, authorized scope, term/end date, configured vs permitted properties, journeys and profiles, cadence, requested-run allowance used/remaining, named users and change requests where applicable. Use server-generated entitlements, not hard-coded pricing, assumed plan names or plan math in client. Scheduled runs, logical optional requests and attempts separate; quota resets on effective period from catalog/agreement. Show usage delays when meter unavailable, never guess remaining amount. Pilot has no included requested-run allowance under catalog draft; managed verification per agreement separate from arbitrary requests. Private offers not advertised. Display next renewal/price only if actual agreement/quote records authorize it; no surprise charges or upgrade checkout.

Onboarding checklist records property authorization, agreed workflows, access/configuration, test data, approval and readiness. No credentials pasted into generic change/support text fields; use future verified secret workflow or approved out-of-band method. Request changes with description, affected property/journey, desired outcome; show request pending and no execution until reviewed. Plan-conditional authenticated/visual/deployment checks require feature, scope, safe implementation and separate setup; do not promise based on plan alone. Offboarding clearly indicates service stop date, access and evidence retention/export rights. Data deletion request routed to approved process, not implied immediate purge of backups.

Support details reflect agreed coverage hours, acknowledgement target and channel, not 24/7 live chat. Show actual request receipt and state if workflow implemented; contact link otherwise. Never promise automatic fix or guaranteed uptime. No chargeable work without explicit quote/approval. For agency white-label report, restrict branding and viewer access by project; no unrelated tenant evidence, internal fees or broader client roster.

## 6. Acceptance matrix

- AV-B04/C06/N02: direct incident/report/export/artifact IDs cannot cross tenants or project assignments; no unauthorized data in initial HTML or caches; revoke session and test expired evidence.
- AV-B05/C03: reported fix vs verified fixed vs inconclusive clearly distinguished, independent retest and unchanged original assertion reviewed; historical report remains immutable.
- AV-C01/C04/C08: skipped/missed/provider-failure examples show correct coverage denominator and gap reason, notification failure separate from incident state.
- AV-C02/C05/C07: effective plan and permission both enforced; double submit not double-counted; unavailable feature offers managed request without executing. No optional-run charge for internal retry.
- AV-C09/N08: expire pilot, revoke access, show correct retention status and no unauthorized historical retrieval.
- AV-N06/N10: phone and keyboard workflow, clear captions and empty/error states; no claims beyond actual scope/availability.

Usability check on fixture: a nontechnical client can identify what was tested, what failed and next step; a developer can reproduce approved issue and understand acceptance criteria; an agency viewer cannot see anything beyond assigned project. No UX tests executed yet. Design, wording and visuals to be reviewed with founder after functional build.
