# P25 — Personalized prospect demo experience

**Checkpoint 09 | Functional draft, not final creative direction**

P11 owns snapshot/grant/approval semantics; P09/P10 own evidence and relevance; B06 owns outreach and K03/catalog owns eligibility. P25 describes what recipients should understand and how they inspect evidence. The design phase will separately decide layout, typography, colours, visual assets, motion, branding and final copy. No public landing-page design or per-prospect handcrafted website required now.

## 1. Objective and non-goals

A qualified recipient should quickly understand why the report is relevant to their business, what was actually checked, what was observed, what the evidence proves and does not prove, what a developer can do, and how a scoped managed pilot could help. Build a reusable evidence-driven template, not bespoke sales sites. Optimize real usefulness and convenience rather than fear, severity inflation or invented loss. No affiliation claim, fake client login, live monitoring illusion, false testimonials, fabricated observations or conversion claims. Do not contact or scan a target on viewing the demo. Initial acquisition may use an approved minimal demo before full visual polish, only after usability, trust, security and commercial readiness checks.

## 2. Recipient content hierarchy (not pixel layout)

| Section | Required information / interaction |
|---|---|
| Identity and context | Recipient business/domain, independent assessment label, observation date, approved revision, what this is and isn't |
| Assessment summary | Count of verified findings in sampled scope, concise observed effects; no overall health score |
| Coverage | Tested pages/profiles/checks and results, gaps and exclusions; definitions or details expandable but material limits visible |
| Finding cards/list | Approved prioritized evidence, observed/expected, severity and relevance separately, uncertainty and time |
| Evidence inspector | Safe annotated screenshot or structured metadata, caption, optional comparison, reproduction steps |
| Developer handoff | Sanitized approved context, expected behavior and acceptance criteria; copy/allowed export with sharing warning |
| Proposed monitoring | Suggested future journey coverage, why useful, permission required; not existing service data |
| Managed pilot / next step | Approved offer or request scoped pilot, agreed limits, no unsupported guarantees |
| Trust/footer | Report version and expiry, independent status, contact and privacy/removal route; no third-party trackers |

First useful view should render identity, date, sampled scope and first confirmed finding or honest no-finding state without opening multiple dialogs. Do not hide absence of coverage behind a misleading hero. On small screens stack evidence and summary; make technical details accessible, preserve browser back/scroll and focus. No animations or decorative charts required. If a view compares desktop/mobile, each image labeled by actual profile, date and expected difference; don't synthesize a comparison image if absent.

## 3. Personalization and evidence interactions

Audience adapters select eligible findings and proposed journeys using structured cohort and verified metadata. Agency: impact on a specific sampled property and possible repeatable client QA service, no unapproved client names. SaaS/AI: public product navigation, signup link visibility etc.; no actual signups or authenticated workflows implied. Commerce: product browsing and public route integrity; cart/checkout or payment coverage only proposed unless separately authorized and actual evidence approved. AI-assisted founders: portable issue packet and independent retest explanation; no assumption about coding agent brand or repo access. General business: public navigation, visibility and relevant technical evidence. Unknown cohort falls back to generic language, not invented platform/persona.

Finding interaction: summary expands to observation, exact approved path (sanitized), timestamp/profile, expected vs actual, evidence refs and safe repeat steps. Technical detail shows check/version and limitations only if approved; no raw trace, token or internal scoring. Evidence viewer supports image enlarge with keyboard and text equivalent, explicit missing/expired state, no remote target load. Optional filters severity/profile/category operate on current approved snapshot only. If requested finding is corrected/revoked, deny stale evidence and show neutral replacement instructions; no silently changed snapshot. Repeated view cannot change approval, meter or trigger test. Agent-ready Markdown/JSON packet may be offered only if grant mode, evidence rights and redaction allow; no automatic external tool invocation. On bearer grant include only approved low-sensitivity public observations; no authenticated evidence. Separate access approval from export approval. No sensitive attachment in unsolicited outreach.

## 4. Actual, proposed and simulated content

Actual observation: evidence-backed, dated, approved, bounded to inspected surfaces and profiles. Conditional implication: describes possible consequence in plain language without quantitative loss claims. Proposed service: future configuration, scope/authorization needed, no promise of discovery or fix. Simulation: optional isolated, explicit “Example workspace — simulated data”, never mixed into actual metrics, customer history or passed checks. No simulation required for R2. For R1 fixtures all content labeled synthetic, not publishable as prospect result. Healthy/limited report still truthful; no pressure to manufacture a defect. If scope mostly blocked, communicate insufficient evidence, not a negative overall assessment; operator decides whether useful to share at all.

Illustrative fixture, not prospect: on sampled pricing route, a navigation assertion failed twice in defined profile; evidence shows 404 response. State “Visitors using this link may not reach pricing” rather than “You are losing revenue.” A developer packet asks to confirm destination and add regression check. A proposed pilot tests agreed journeys after permission. Do not claim current state from historical snapshot or fabricate before/after result.

## 5. Publication, access and conversion flow

Operator generates local preview (no grant). Review exact source revisions, evidence captions/alt, conditional implications, limitations, recipient, access mode, pricing/terms and redaction. Approve exact revision separately from publish. Token high entropy, digest stored, expiry default seven days within max 14 and evidence retention. Use HTTPS; exchange link for scoped session if implementation supports; private/no-store, noindex, no-referrer, authorization of every asset, revoke derived sessions. No third-party analytics, fonts, remote images, external iframe, hidden payloads or raw token in logs. Approved snapshot DTO includes only safe fields. Public brand page separate from private recipient pages. Link may be forwarded; disclose this for low-sensitivity bearer grants. Sensitive content requires verified recipient access or omit from demo. Grant link copy only after successful publication response; no automatic renewal or outreach.

Recipient opens link -> access checked -> approved snapshot rendered -> inspect evidence/packet -> voluntary next-step contact. Contact CTA should lead to genuine supported channel or reviewed contact action, no fake form success, automatic payments or promise to schedule. For uncertain pilot eligibility use request scoped pilot, quote separately; no private $249 fallback exposed, founding offer only eligible approved quote. Clearly communicate the one-off report isn't continuous monitoring; pilot requires authorization, setup, terms and payment. A contact link does not authorize new testing. Operator manually records relevant reply/pilot outcome. No third-party pixels or covert individual analytics. Minimal aggregate usage measurement only if later approved and disclosed; prioritize measured operator preparation time and actual replies.

## 6. Failure states and release checklist

| Condition | Recipient response / behavior |
|---|---|
| Expired, revoked, unknown or wrong recipient | Generic report unavailable; no company or evidence leak; approved contact for updated report |
| Missing asset within valid snapshot | Clearly unavailable, safe textual observation if still approved; no substitute or external fetch |
| Partial/blocked audit | Coverage warning and reason classes; no comprehensive assessment claim |
| No confirmed findings | Explain sampled scope and outcome, not “perfect website”; proposed monitoring optional |
| Stale observation | Date and limitation always visible; no “live” claim or silent rerun |
| Unsupported export | Explain availability, no broken or fake action |
| API/network failure | Safe retry for read only; not permission failure bypass; no cached other recipient data |
| Fixture/local preview | Persistent simulation/draft label; no external share control |

Release gates: AV-A07/A09/A10/A11/A13/N02/N03/N06/N10 and P27/P28 tests; test two different recipients and cross-asset access, direct route/token expiry/revocation, no scan-on-view, XSS and markup escaping, no hidden fields, approved revision immutability, real vs simulated labels, safe export, responsive keyboard flow, stale/partial/no-finding states and quote source. Human reviewer confirms evidence and contact channel. Measure time-to-understand and preparation minutes in controlled demo; ask real recipient feedback only when compliant outreach starts. Later founder visual design phase uses actual fixture screenshots and usability findings; no invented final palette or aesthetic selection in this batch.
