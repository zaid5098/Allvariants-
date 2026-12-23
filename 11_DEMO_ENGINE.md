# Allvariant — Personalized demo and acquisition experience engine (P11)

**Checkpoint 05 | 2026-12-22 | Draft implementation specification.** P11 turns P06–P10 results into a reusable sales asset. P25 owns detailed interaction/design, P26 export layout, W09 copy, P27 security, B06 outreach and K02/K03 commercial entitlements. No new application per prospect. No runtime prompts, implementation, live sharing or outreach in this checkpoint.

## 1. Product intent

Deliver an experience that feels like a useful first engagement, not a generic scan or misleading replica of a prospect's app. The recipient should understand within one minute: what was actually checked, what was found, why it matters, how to reproduce it and what a managed pilot would add. A developer should see sufficient verified evidence to investigate without a meeting. A business owner should see the relevance without technical jargon or invented loss estimates. A prospect with no material findings receives an honest summary of observed coverage and optional monitoring proposal; never invent issues to justify outreach.

Primary product: private, responsive, read-only report/workspace with real approved evidence. Secondary: static local HTML preview/export and short email-ready summary. Optional simulated recurring monitoring preview is clearly separated and labeled on each simulated panel. A prospect demo never runs a new scan, alters targets, connects accounts or exposes internal tools. Use Allvariant's brand and permitted personalization; don't impersonate the prospect or suggest endorsement. No mandatory account signup just to view a low-risk approved report; access model must match sensitivity.

## 2. Generation pipeline

1. Operator selects prospect/property and reviewed P08 audit result. Check source eligibility, authorization history, current scope and record no further requests to target.
2. Load approved P09 finding revisions and redacted publication artifacts; P10 assessments, exact tested coverage, omissions and timestamps. Do not fetch arbitrary website content while rendering the report.
3. Select audience profile template (agency, SaaS/AI, commerce, general web). Use explicit reviewed company display name and property, optional permitted wordmark; default neutral presentation with no copied logo. Include actual business relevance only if sourced.
4. Build typed immutable `DemoSnapshot`; generate deterministic headline, summary, finding cards, coverage, next steps and plan offer from catalog. Optional AI later can rewrite approved facts within schema and must abstain on unsupported claims. Default templates sufficient.
5. Render local draft, validate schema, evidence links, sanitization, accessibility, claims and pricing. Internal preview clearly watermarked DRAFT; preview is not externally accessible.
6. Operator reviews full page, redacted evidence, simulated labels, copy, offer, link expiry and contact policy. Approve specific revision; freeze and publish through secure sharing mechanism only when P27 gates pass.
7. Create outreach-ready summary referencing approved demo and strongest genuine finding; B06 handles manual send and suppression. No automatic emails, tracking pixels or pressure tactics. Record delivery state separately from demo state.
8. Expire/revoke when intended recipient changes, scope revoked, evidence corrected/stale or data policy requires deletion. Re-render only via new revision and review. Do not silently change a sent report.

## 3. Content structure and interaction

| Section | Purpose | Required data / behavior |
|---|---|---|
| Header | Establish identity and status | Allvariant, property/company, prepared date, private report, explicit one-time audit label |
| Executive summary | Show strongest useful result | Verified findings count, concise scoped summary; no overall health score or revenue claim |
| Coverage strip | Establish credibility | Pages, profiles, planned vs conclusive checks, blocked/untested items and scope disclaimer |
| Prioritized findings | Explain what matters | P09 approved revision, P10 severity and relevance, accessible filters, strongest evidence first |
| Evidence inspector | Make findings actionable | Safe screenshot, caption, expected/actual, timestamp/profile, response status or relevant excerpt, reproducible safe steps |
| Technical detail | Help developers investigate | Sanitized route, check/version, environment and limitations; no raw traces or tokens |
| What worked | Balanced results | Actual passed assertions and their scope, not “everything works” |
| Recommended monitoring | Translate into service | Candidate journeys and permissions required; explicit distinction between checked and proposed |
| Managed pilot | Commercial action | Current approved quote, scope, dates/conditions, setup/support boundary, contact or booking request |
| Footer | Trust and controls | Contact, report version, expiry, privacy/contact for deletion, no affiliation/endorsement claim |

Audience adaptations: agency: portfolio view only for individually permitted properties; do not expose another client's evidence, even if agency has public case study. SaaS/AI: focus on public marketing/docs/pricing/navigation, label authorized app onboarding as proposed. Commerce: public product and navigation integrity; cart/checkout/payment not tested without authorization. General web: public conversion routes, form visibility only. No “live” status badge, real-time monitoring chart or actual customer revenue KPI in a one-off demo. If showing simulated trend/history, place in isolated “Example monitoring workspace — simulated data” view; no mixing with actual observed counts. No fictional customers, testimonials or case study logos.

## 4. Example actual-vs-proposed narrative (synthetic fixture)

Observed: “On 22 Dec 2026, the pricing link on the sampled homepage returned HTTP 404 in two eligible desktop runs. Screenshot and response metadata show the tested route. We did not test signup or billing.” Conditional impact: “Visitors using this link may be unable to reach pricing.” Suggested action: “Verify the current pricing URL, update the link if unintended, and add a monitored navigation check.” Proposed managed pilot: “With your authorization we can configure three agreed journeys and monitor them during a seven-day pilot.” All this example data is fictional; production templates render actual dates/evidence or omit unknown fields. No promise that an issue exists today after the report date.

## 5. Data contract and publishing rules

```
DemoSnapshot { demo_id, revision, prospect_id, property_id,
  audit_id, audience_profile, display_identity, snapshot_at,
  scope_summary, coverage, findings[], passed_assertions[], limitations[],
  proposed_journeys[], simulated_preview?, offer_ref?, template_version,
  schema_version, source_revision_refs[], approval_state,
  approved_by?, approved_at?, expires_at, content_digest }
ShareGrant { grant_id, demo_id, revision, token_digest, access_mode,
  recipient_ref?, created_at, expires_at, revoked_at?, issuer_id }
DemoFinding { finding_id, revision, severity, confidence_band,
  title, observed_effect, conditional_implication, reproduction_steps[],
  evidence_refs[], suggested_action, observed_at, profile_label, limitations[] }
```

Every actual metric and claim references a structured approved record. Use allowlisted text fields, escape/render as text, reject arbitrary HTML/JS from websites, metadata and AI. Do not embed remote untrusted HTML, iframes, images or scripts. Evidence URLs are generated by controlled artifact service and authorized per request. Sanitize outgoing source URLs, never expose query tokens or credentials. No arbitrary scripts in static HTML; if interactive assets are needed, package controlled build assets with restrictive CSP. Static export contains only sanitized approved data, no hidden raw JSON/credentials; local drafts may not be forwarded without approval. No host/provider chosen yet. Template rendering should not require AI or API calls.

## 6. Secure sharing and lifecycle

State: draft -> awaiting_review -> approved -> published -> expired/revoked; rejected goes back to new draft revision. Approval of one revision never approves another. Publication can fail safely; an approved draft is not a delivered report. Default share TTL seven days, not exceeding evidence retention. Generate cryptographically random high-entropy token (at least 128 bits), store only digest, HTTPS, server validates grant/revision/expiry on every request and asset read. Rate limit access; no enumeration, no indexing (noindex headers plus exclude sitemap; not a security boundary), private/no-store cache, Referrer-Policy no-referrer, no third-party analytics or remote fonts on sensitive pages. Prefer exchange of link token for limited secure session with redirect to clean URL, avoiding token in logs and referrers. Redact credentials/tokens from access logs; no storing raw bearer links in general CRM logs. Links are bearer credentials and may be forwarded: only approved low-sensitivity public observations in this access mode; sensitive or authorized authenticated content requires verified-recipient access, not anonymous links. No raw trace, internal fit score, private contact data, operator notes or unapproved findings in network payloads.

Grant revocation, expiry, deletion or corrected evidence blocks all dependent views/assets; show neutral “This report is no longer available. Contact Allvariant for an updated copy.” A downloaded static export cannot be revoked; warn before exporting, default no export for sensitive reports. No external publish until verified access controls, data policy and P27/P28 test gates. Use local review-only HTML if not ready. Demo access does not authorize additional scans or recurring tests. Contact CTA may open a reviewed contact link; no payment collection in initial prospect demo.

## 7. Commercial conversion and operational flow

Use versioned pricing catalog (K02/K03) rather than duplicating amounts. Free one-time demo; eligible founding pilot $99, standard $199; first-three-customer founding rate restrictions and private Starter are handled by commercial eligibility, not an automatically exposed discount. If eligibility/quote uncertain, display “Request a scoped pilot” and send approved quote separately. Show agreed coverage, monitoring window, permission requirements, support hours, exclusions and conversion-credit terms when applicable. No guarantee of bug fixes, revenue recovery, round-the-clock support or full application coverage. Paid service begins only after authorization, confirmed scope, readiness and agreed payment terms. CTA success must reflect actual action (no fake booking/payment).

Internal operations: choose prospect -> run approved audit -> inspect candidate queue -> approve evidence -> preview demo -> review offer -> publish -> manual outreach -> note reply/pilot disposition. Track unique qualified accounts, approved demos, delivered outreach, relevant replies, paid pilots and renewals. No silent tracking pixels, covert individual behavioral profiling or fabricated engagement. Optional minimal aggregate access metrics only after privacy review, with defined retention and clear distinction from email delivery/open metrics; do not use email open rates as evidence of interest. Track founder minutes to produce each demo and rejection reasons. Initial target is a reusable template and short human review, not 100% automation; actual time measured in fixtures/pilots.

## 8. Visual and quality direction

Premium developer-infrastructure feel: concise typography, ample spacing, restrained color, technical evidence easily inspected, meaningful status labels and honest sample counts. Mobile-responsive, keyboard-accessible, readable contrast; don't rely on color alone. Expandable technical details, stable image aspect ratios, alt descriptions of evidence, clear empty and error states. Avoid fake dashboards and decorative charts that imply live telemetry. Design P22/P25 specifies final tokens and layouts. Local HTML preview should load without external fonts or trackers. Show no findings state with scope and limitations; partial report prominently labels incomplete coverage; revoked report doesn't leak company or evidence. Report generation failures stay internal and are retryable without additional target scans.

## 9. Acceptance gates

- Given fixture audit with one confirmed issue, one observation, blocked check and healthy results, rendered page accurately distinguishes each; no unsupported claim and no internal fields in browser payload.
- Same input/version yields equivalent content; distinct prospects use same code, isolated data; re-render does not contact targets. No HTML/script injection via company names, page titles, evidence captions or AI text.
- Reject unapproved/missing/expired evidence, stale revised claims, mismatched property/tenant, unsafe URLs and sensitive artifact publication. Verify asset direct requests, token expiry, revoked grants, cross-tenant access, cache/referrer controls and noindex. No external demo until these tests pass.
- Verify actual vs simulated labels on all routes and export; pricing matches approved quote/catalog, discount not leaked, limitations visible on mobile, no fake CTA actions.
- A human reviewer can reproduce evidence on a controlled fixture and understand the offer in a usability review. Measure generation time, review time, accessibility and publication defects. No unverified automated outreach.

Open: host and secure sharing implementation, actual UI specification, legal/retention policy, artifact access strategy, real prospect demo and operator workload benchmarks. No code or external demo generated here.
