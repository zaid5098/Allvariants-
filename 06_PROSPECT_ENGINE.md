# Allvariant — Prospect intelligence engine (P06)

**Checkpoint 04 | Engineering design draft | 2026-12-22.** No live discovery, outreach or implementation. B04 owns commercial fit criteria, B06 owns outreach policy, P07 owns bounded website inspection, P09/P10 will own verification/severity, P11/P25 will own demo generation and experience. P27/P28 security and acceptance specs are required before external execution. No AI or paid lead database required for initial operation.

## 1. Outcome and scope

Generate a short reviewable queue of suitable US companies, not a large list of scraped contacts. Produce reliable, source-backed account intelligence and a traceable explanation of why a prospect merits operator time. Support agencies, SaaS/AI products, ecommerce and selected lead-generation businesses; no Shopify hardcoding. A human can import a company, assess its fit, specify a target, approve a bounded inspection, review evidence and prepare a personalized report. The same workflow later enables batch intake with explicit source and budget controls. A strong demo requires a commercial fit and meaningful findings; the engine cannot manufacture either.

Non-goals: autonomous mass prospecting, guessing contact emails, scraping private profiles, finding vulnerabilities, bypassing rate limits, inferring spend/revenue from visual appearance, autonomous messaging, automated sales qualification as a prediction of purchase. No use of customer monitoring data for unrelated sales.

## 2. Inputs and source adapters

Initial sources: founder-supplied URLs, permitted company-owned pages, official directory pages (manual review of terms before use), public company release notes, public service and pricing pages, appropriately licensed structured exports. Agency portfolio links are candidate relationships only. B04 and E17–E20 identify research starting points, not licenses. Avoid purchased/scraped lead lists and personal social profile enrichment. No API key required for manual mode. Future permitted search API adapters are optional and replaceable; assess cost, redistribution rights, quotas and contractual use independently.

Proposed source registry fields: source_id, source_kind, owner/provider, base_url, access_method (manual/approved_api/approved_fetch), terms_url, terms_reviewed_at, allowed_fields, prohibited_fields, permitted_purpose, retention_rule, limits, license notes, status (pending/approved/blocked/expired), reviewer. Default pending; automated adapter disabled until approval. Terms expiry or new restrictions pause jobs. A manual import is not an exemption from rights and privacy. Robots directives are additional crawling constraints, not authorization (E35). If terms unclear, hold automation and seek legitimate source or permission.

Adapter result contract: records, source provenance, fetched_at, next_cursor (optional), requests_used, budget_used, status and typed error. Do not require scraping implementation for manual sources. Import CSV/JSON with preview, validate allowed columns, row limit, file size, encoding and formula injection-safe export; reject unknown dangerous fields or review before import. No external URL fetch on import by default. Future adapters must have pagination caps, per-source rate limits, timeouts, idempotency, backoff and kill switch. No rotating identities or proxies to evade blocks.

## 3. Conceptual data model

Final SQL/API contracts P17/P18 pending. Use stable opaque IDs, timestamps UTC, enums with versioning and explicit nulls. Account is business entity; property is website/app; contact route is separately sourced; relationship is not ownership. Do not dedupe agency clients into the agency's domain.

| Record | Minimum fields |
|---|---|
| Account | account_id, display_name, primary_domain, segment, country (nullable), identity_status, owner_id, created_at, updated_at |
| Property | property_id, canonical_origin, start_url, owner_account_id (nullable), relationship_status, scope_status, last_review_at |
| Relationship | account_id, property_id, relation_type, evidence_id, observed_at, confidence, status; historical portfolio vs confirmed current authority |
| SourceEvidence | evidence_id, source_id, public_url, accessed_at, claim_type, short factual observation, freshness_status, confidence, reviewer, permission/retention tag |
| ContactRoute | account_id, channel, professional address or contact URL, source_evidence_id, role, eligibility, verification date, suppression link; name optional only if legitimately public and necessary |
| FitAssessment | account_id, rubric_version, factors with nullable ratings and evidence references, lower/upper bounds, known_weight, tier, reviewer, assessed_at |
| InspectionScope | scope_id, property_id, mode, allowed origins/paths/actions, explicit restrictions, policy version, review evidence, approval/expiry/revocation, budget |
| AcquisitionCase | case_id, account_id, property_ids, state, score snapshot, scope_id, review flags, evidence readiness, demo reference, last_transition, closure_reason |
| Activity | actor, case_id, action, timestamp, prior/new state, reason, correlation_id; no raw secrets |
| Suppression | normalized professional route/account as appropriate, reason, effective time, minimal retention basis, status; independent of deleted lead |

Data minimization: store short factual claim and URL rather than full page when possible. Treat HTML, embedded JSON, external content and AI outputs as untrusted. Escape report text. Do not store session tokens, sensitive personal data, private addresses or personal email guesses. Source text may be subject to copyright and terms. Support correction, review and deletion workflows; suppression persists only as necessary for compliance. Final retention policy P27/L-series pending. Proposed review cycle: unresolved candidates 30 days; stale sources recheck before use; delete unnecessary records and artifacts under approved policy. Not a live retention promise.

## 4. Normalization and identity resolution

Parse using maintained URL parser; http/https only, no userinfo; preserve legitimate path/query semantics; strip fragments and known tracking parameters only when they are irrelevant and reviewed. Normalize host case, IDNA, default ports; handle trailing dot consistently; public suffix-aware registrable domain is grouping hint, not proof of same entity. Preserve origin and original source URL. Do not auto-merge subdomains, hosted tenant sites, franchisees or agency clients. URL input validation does not authorize network requests. Never fetch a private/internal target for prospect mode. P07/P27 own actual network protections.

Deduplication sequence: exact approved business identifier/domain match → candidate match based on normalized company name + geography + source context → manual resolve conflict. Exact property key is normalized origin plus scope/path as required for tenant-hosted apps. On merge preserve provenance, historical status and suppression; stricter suppression wins. Stable idempotency key per source record or normalized import row + source identity. Reimport refreshes observation timestamp only if the source was actually checked again; do not overwrite stronger evidence with weaker inferred data. Track version and undo incorrect merge via audit event. Example: `studio.example` and `client.example` remain distinct, with portfolio relation; `store.example/brand-a` and `/brand-b` may be distinct businesses and cannot automatically share access.

## 5. Qualification and scoring contract

Gate first: identity sufficiently established, legitimate professional contact route where outreach planned, source allowed, scope eligibility, no suppression, service fit, manageable complexity, no conflicts, adequate ability to deliver. Maintain separate gate statuses `PASS`, `HOLD`, `REJECT` with typed reasons and reviewer. Candidate can be researched while inspection is held. Authorization cannot be inferred from commercial fit. Keep technical readiness distinct from contact readiness; a no-contact account cannot become outreach eligible just because a defect exists.

Apply B04 rubric version `fit_v0` after evidence review. Factors 0–4 or null: recurring need (25), commercial capacity (20), reachable buyer (15), demo feasibility (20), service fit (15), timing (5). For known factors sum weight*rating/4; known_weight is sum known weights; upper=lower+(100-known_weight). Null does not mean zero; display range and evidence coverage. Tier A if lower>=70 and coverage>=80; Tier B if lower>=50 and coverage>=65; otherwise research/hold. No rounding before comparison. Do not claim calibrated purchase likelihood or normalize away uncertainty. Changes require rubric version and rationale; recomputation preserves old snapshots. Example 4,null,3,4,3,2 → lower 70, upper 90, coverage 80, Tier A if gates pass. Commercial capacity evidence indicates plausible paid operations, not exact budget. Timing evidence expires and can be reassessed; avoid scoring an unrelated hiring announcement as urgent.

Separate readiness after audit: `NOT_ASSESSED`, `CONFIRMED_USEFUL`, `REVIEW_REQUIRED`, `HEALTHY_WITHIN_SCOPE`, `BLOCKED`, `INCONCLUSIVE`. Rank queue by eligible Tier A then B, evidence readiness and recency, and review cost. A verified finding does not override suppressed status. Healthy eligible accounts may get a clearly labeled coverage demo, not a defect claim. P09/P10 set issue severity; this rubric must not inflate minor observations for sales. Human override can adjust ordering or decline with reason, never override gates. Keep score explanation visible internally; prospect-facing demo should not expose commercial capacity scores or speculative buyer labels.

## 6. Workflow state machine

| State | Entry condition | Next / exceptional transitions |
|---|---|---|
| imported | Source provenance recorded | identity_review / duplicate / rejected |
| identity_review | Operator verifies business and target relation | qualified / held / rejected |
| qualified | Fit record and gates satisfied for intended next step | scope_review / held |
| scope_review | Approved P07 scope policy and target record | audit_ready / permission_hold |
| audit_ready | Budget and target scope current | auditing / held |
| auditing | Idempotent dispatch to website/audit engine | review_required / blocked / retry_later |
| review_required | Observations recorded | demo_ready / needs_verification / no_useful_evidence |
| demo_ready | Verified/clearly labeled coverage, approved report | outreach_ready / held |
| outreach_ready | Suppression, channel, freshness, consent and B06 review pass | contacted (manual event) / held |
| contacted | Actual send logged | replied / followup_eligible / declined / closed |
| replied | Actual response logged | pilot_scoped / declined / closed |
| pilot_scoped | Written scope pending gates | paid (confirmed invoice) / closed |
| paid | Collection confirmed, authorization separate | configuring / active after readiness |
| closed / suppressed | Terminal for campaign | Reopen only with documented legitimate reason and no suppression |

Transitions use optimistic version or transaction, event audit and authorization. Do not allow skipped required review via UI or direct API. Revocation cancels queued execution even after payment; suppression prevents contact but does not itself delete legitimate service records. Stale source/expired scope may return case to hold. No auto-send; export draft only, with explicit final review. Separate prospect and tenant lifecycle even if same business; conversion copies only necessary data and preserves access boundaries. No prospect can access admin score, internal notes or other customers.

## 7. Jobs, budgets and operational UI

Initial manual-first pipeline: import → review → assess → prepare scope → request audit → review report. Local-first CLI or internal UI later; choose after P16. Worker jobs return typed outcome, not arbitrary external side effects. Provisional batch bounds: 30 candidates total for first comparison; CSV cap 100 rows, five reviewed cases per audit batch, one active audit per origin, default concurrency one for prospect work. B06 time cap 30–40 minutes per candidate. No paid API calls by default. Record operator minutes, provider usage, requests, browser seconds and cost estimate vs actual. Circuit breaker for repeated 429/403/block, timeout or provider outage. Exceed budget → hold with explicit reason, never silently continue or substitute fabricated results. Tune bounds using fixtures and authorized pilots. Manual route remains usable if adapter offline.

Internal UI: list with segment, company/domain, tier range, known weight, source freshness, scope status, evidence readiness, cost/time, next action and hold reasons; filters and review queues. Detail view: source evidence timeline, factor explanations, linked properties, contact path, suppression, scope preview and audit results. Distinguish source observation from inference. Bulk action limited to safe import/tagging and approved queue preparation, not unreviewed scans/sending. Approved demo export contains only prospect-safe evidence and authorized branding. Audit actor and timestamp on approval.

## 8. Acceptance criteria and fixture scenarios

- Import duplicate account twice, plus agency-client relationship and same-host distinct tenant paths: correct dedupe, no access or suppression loss; malformed CSV and unsafe fields fail safely.
- Null budget factor yields 70–90 with 80% coverage in example; no auto-upgrade from missing data; changing rubric preserves past score.
- Suppressed high-fit lead cannot become outreach_ready; revoked/expired scope cannot enqueue or execute; no UI/API path overrides it.
- Source terms status pending or expired blocks automatic retrieval; manual import records provenance without fetching; rate-limit triggers pause rather than evasion.
- Blocked audit is not a defect; healthy report labels scope, no fictitious issue; verified evidence does not automatically grant contact.
- Repeated dispatch/callback creates one run/case transition; crash/retry resumes safely; cost cap and job cancellation are observable.
- Prospect-facing payload excludes internal fit, contact data, unrelated targets and raw sensitive logs; cross-tenant access denied.
- Fixture data explicitly marked synthetic; no real network needed for tests. Track manual effort per case, provenance completeness (100% required for scored claims), eligible rate, reviewed-useful rate and false-positive review rate. Set performance targets after benchmark, not invented commercial forecasts.

## 9. Dependencies and open choices

P07 scope policy and page inventory; P08 check runner; P09 evidence verification; P10 scoring/impact; P11 demo; P16–P18 data/API; P27 security/privacy; P28 testing; B06 compliance and sales; L14 final legal review. Source-specific automation approvals, actual sample accounts, data deletion retention, provider budget, final schema and exact UI pending. No runtime prompts, AI provider, directory scraper or prospect contact implemented here.
