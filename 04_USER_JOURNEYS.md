# Allvariant — User journeys and operating flows (P04)

**Checkpoint 06 | 2026-12-22 | Draft.** Functional journey contracts for founder/operator, prospect, direct client and agency. Not final UI or marketing copy. P02 requirement IDs are the traceability anchors. P22–P26 will design actual screens; verify customer guides against implemented flows later.

## 1. Founder: identify and qualify the right prospect (AV-A01–A04)

Entry: operator opens Acquisition Studio with a chosen cohort (agency, SaaS/AI, commerce; coding-agent usage is a cross-cutting signal). Import or manually add account and public source URL. Review identity/domain normalization, existing records, suppression and commercial fit dimensions. Check evidence behind each factor; unknown budget or contact is not silently invented. Set research priority; deprioritize if low fit, insufficient signals or no reachable buyer. Record source and date.

Select a suitable public property. Review applicable source/target policies and proposed permitted actions; choose a bounded scope and note rationale. Scope is a hard gate, not score threshold. An unknown permission, unavailable policy, internal URL or deny signal blocks execution. Operator may request appropriate clarification/consent, choose a different prospect, or close research. No automatic contact. When scope and security gates are satisfied, plan eligible pages and checks from P07/P08 under the shared budget. UI must show what will not be tested. Expected output: qualified prospect with evidence and scope, or explicit exclusion reason.

## 2. Founder: generate a trustworthy demo (AV-A05–A14)

Start scoped audit; inspect queue, budget, observed pages and terminal status. If website blocks automated access, stop rather than bypassing. If infrastructure fails, mark inconclusive. If budget expires, preserve partial coverage. Candidates enter evidence review; operator examines expected/actual behavior, screenshot or other corroboration and safe reproduction details. Reproduce material candidates within approved remaining budget. Downgrade ambiguous findings, redact sensitive material and record review decisions. A healthy report may be valuable; do not manufacture faults. Deprioritize outreach when there is no credible relevant value.

Generate draft personalized report using company name and approved public context. Preview desktop/mobile experience; verify evidence, limitations, correct URL, issue packet contents, offer and CTA. Real findings and simulated future workflow are visually separated. Select appropriate pilot offer with manually approved founding slot if available. Approve immutable snapshot and create expiring, revocable grant. Copy outreach context and send manually using compliant channel; record outreach and suppression. Do not expose prospect contact records or internal scoring. If a finding is corrected after publication, revoke old grant and issue revised snapshot only after approval. Track actual preparation minutes and outcomes, not imagined conversion.

Success: a genuine, actionable, reviewed report ready for appropriate sharing. Alternate end: no material issue or permission; no deceptive email or automated repeated testing.

## 3. Prospect: experience value before a meeting (AV-A09–A13)

Entry: recipient opens a private link. Access gate checks grant scope, expiry and revocation; private evidence is not indexable. If link is invalid, show neutral expired/unavailable message and safe contact path without leaking the target identity. No account signup required for the intended low-friction demo; grant limitations and risk of forwarding explained at publication. Sensitive client data must never be placed in a bearer-link prospect report.

Recipient sees why the report exists, tested scope, date, top verified findings or honest healthy/limited result and example of how ongoing service works. Each issue shows evidence, observed/expected behavior, reproduction, likely business relevance and limitations. They can open approved screenshots, copy/download sanitized agent packet and understand how to hand it to their own developer or coding agent. They may choose to reply or request a scoped pilot. No fake login, fake urgency, invasive tracking or surprise checkout. Opening a report never runs a test.

Success: prospect understands useful observed evidence and a concrete paid next step; they may also resolve the issue themselves or decline. Do not obstruct portability to force purchase. A demo is not a guarantee, legal security assessment or full functional audit.

## 4. Buyer: accept and activate a limited pilot (AV-B01–B04)

Discuss desired journeys, release patterns, test environment, business support window, authorized scope, exclusions, operator workload and available capabilities. Approve written quote and authorization from property owner or authorized agency representative. Proposed seven-day pilot: one property, three agreed journeys, two profiles, scoped cadence from K02, $199 standard/$99 eligible founding offer; verify catalog and actual supported checks before quote. Record payment via reviewed manual event. Pilot begins at agreed activation, not invoice date. No auto-renewal.

Operator provisions tenant and assigned users, reviews exact allowed paths/actions, configures safe test account/credentials only if supported and explicitly needed, records cleanup and test-data rules. Confirm recipe baseline on controlled/authorized environment. Reject real payment, arbitrary code, unsupported authenticated actions or unsafe target. If onboarding reveals unsupported scope, negotiate narrower scope or handle cancellation/refund according to agreed terms, not silent downgrade. Activation requires approved scope, paid status, verified coverage and safe delivery channel.

Success: buyer sees agreed coverage, schedule, limitations, support and expiration; operator can reproduce successful baseline and inspect logs without exposing secrets. Alternative: blocked onboarding, no scheduled work until resolved.

## 5. Client: inspect an incident and send to coding agent (AV-A11/B05/C03/C04)

Client receives redacted verified alert during agreed delivery workflow, opens authenticated project incident, reads affected journey, timestamps, profile, severity, expected/actual behavior, evidence and known limitations. Client can copy/download agent-ready packet or send it to their own developer. No direct agent dispatch claim unless a specific integration is enabled and tested. They can mark fix reported and request an eligible retest; marking fix reported does not close incident. Operator reviews scope, budget, deployment/build context and original assertion. Retest executes independently, preserving both failure and new result. On VERIFIED_FIXED, show verification time and build if known; on STILL_FAILING, explain remaining failure; on INCONCLUSIVE, surface missing evidence or blocked execution and next action. A customer can dispute or flag a false positive; operator review preserves history and corrects affected artifacts/reports.

Example: mobile primary CTA overlap is observed and verified; founder passes packet to Claude Code or Codex; agent updates layout locally; customer deploys; authorized retest verifies CTA unobstructed under specified profile. No repository access required for this initial loop; no claim about unrelated browser widths. Direct remediation by Allvariant is a separately scoped later service.

## 6. Agency: manage portfolio and downstream access (AV-C02/C06)

Agency admin sees its authorized portfolio, coverage and project-level incidents. Select project, assign downstream viewer, review white-label report and approved evidence. Customer identities and reports are isolated per project. A downstream viewer cannot enumerate agency portfolio, billing or other client evidence. Branding is configured within approved boundaries; no false affiliation, removal of required disclosures or impersonation. Adding another property/journey checks current effective plan limits and obtains separately evidenced target permission; deny over-limit or unauthorized request with next step. Revocation by agency or property owner stops runs and grants for affected scope. Agency retains customer and engineering relationship; Allvariant performs contracted QA only.

## 7. Recurring delivery, support and renewal (AV-C01–C10)

Operator monitors schedules, missed runs, verification queue, incidents, maintenance workload and costs. Client sees last observation, next planned check, coverage gap and authorized reports. Weekly report separates executed, passed, failed, skipped, blocked and inconclusive observations, includes verified incidents and retests, and does not claim absence of untested defects. Support request acknowledged within contracted window; scope changes quoted or counted under allowed small-change allowance. No unlimited work or promised always-on human response. If provider or budget fails, pause/degrade affected coverage with notice; recover without backlog storm.

Before pilot expiry/renewal, review actual usage, quality, scope, labor and agreed price. Customer receives explicit recurring offer, eligible pilot credit and founding rate duration if applicable. No automatic charge in initial manual billing. At downgrade resolve over-limit configurations before effective date, no silent deletion. Cancellation/expiry stops jobs, revokes test credentials and private access as agreed, offers appropriate export and applies retention/deletion policy. Operator records outcome and learns from objections. Metrics include paid conversion, retention, hours per account and actual costs.

## 8. Future developer-led flow (deferred)

A developer may eventually connect an authorized CLI, MCP or API client, import verified issues and request retests; write actions need separate approval and entitlements. A future self-service flow requires secure onboarding, abuse prevention, billing, support, developer documentation and measured demand. A future model research workflow uses explicitly rights-cleared data or controlled fixtures, separate from customer operations. Neither is prerequisite for the current managed business.

## 9. UX and acceptance review

Review each journey with real implemented fixtures, keyboard/mobile usability, clear loading/empty/error/permission states, accurate status and expected next action. Include negative cases: denied scope, no defects, expired grant, failed redaction, pilot payment without consent, cross-project access, expired contract, optional quota exhausted, blocked retest and reported fix without deployment evidence. Q01/Q02 record actual test outcome before customer-facing docs are finalized. No customer flow is declared working merely because this specification exists.
