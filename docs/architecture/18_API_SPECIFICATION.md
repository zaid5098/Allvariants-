# Allvariant — API contracts (P18)

**Checkpoint 07 | 2026-12-22 | Draft internal HTTP contract, not a public developer API.** P02 AV-* requirements, P03 feature semantics, P17 persistence, P27 access/security. No endpoints deployed. REST/JSON v1 over HTTPS, same-origin UI. Local fixture API bound to loopback, no public dev-auth bypass. Future SDK/MCP can use approved projections after separate review.

## 1. Conventions and security

`/api/v1` prefix; all IDs opaque. JSON schemas strict with unknown keys rejected at writes; bounded arrays, strings, URLs and request bodies, typed enums. No arbitrary executable scripts or SQL. UTC ISO timestamps; money integer cents; integer usage units; schema version in snapshots/exports. Return `200` for retrieval/update, `201` creation with Location, `202` durable queued operation with job reference, `204` delete/revoke with no body. Use cursor pagination `?limit=25&cursor=...` max 100; stable sorting, opaque cursor bound to filter and tenant; never return total via unbounded scan. Query size/rate limits per principal and global budget. `If-Match` row version for mutable configuration; `409` conflicts, `412` stale version. No raw exception or stack trace to client. Correlation ID logged and returned, sanitized error metadata only.

Identity: hosted session from verified provider (P20); use server-side HttpOnly Secure SameSite cookie with scoped short-lived session or validated bearer for dedicated non-browser service. CSRF protection on mutations (origin plus session-bound token where applicable); do not trust client role or tenant headers. Map issuer+subject to current live membership and project scope; distinguish operator, tenant admin, project viewer, prospect grant, worker. Server checks entity ownership on every read/write, not just list. Cross-tenant object lookup returns generic 404; unauthorized actor no sensitive details. Worker credentials short-lived scoped to one job/fence; separate service routes. Prospect grants are not user identity. No broad CORS; explicit approved origin if a future integration requires it.

Mutating asynchronous or money/quota operations accept `Idempotency-Key` (opaque random key, required); bind to actor, route, tenant and canonical request hash. Replay same request returns same result; mismatched payload conflicts. Expiry at least retry horizon; permanent logical uniqueness independent of idempotency cache. All routes include actor and permission checks plus schema validation. Approval/revoke/audit records written even when no external action occurs.

```json
{"error":{"code":"SCOPE_REVOKED","message":"This test scope is no longer active.","request_id":"opaque","retryable":false}}
```

Error taxonomy: 400 INVALID_REQUEST, 401 UNAUTHENTICATED, 403 ACTION_DENIED (no cross-tenant metadata), 404 NOT_FOUND, 409 STATE_CONFLICT / IDEMPOTENCY_CONFLICT / QUOTA_EXHAUSTED, 412 STALE_REVISION, 422 UNSUPPORTED_CHECK / UNSAFE_SCOPE, 429 RATE_LIMITED (Retry-After where meaningful), 503 PROVIDER_UNAVAILABLE / SERVICE_PAUSED. Policy deny during asynchronous execution yields job BLOCKED, not HTTP site defect. No unrestricted URL proxy.

## 2. Internal acquisition and review routes

All `/ops` routes require assigned operator; owner only for sensitive budget and membership settings. List routes scoped; no contact details outside internal workspace. [P33](../design/33_SUPER_ADMIN_PANEL.md) is a proposed platform capability boundary. Assigned operator or tenant roles confer no platform-wide authorization. Resolve any future admin endpoints through P31 and P27 before exposing platform data.

| Method + path (relative to prefix) | Request / response contract |
|---|---|
| POST /ops/prospects | company, domain, cohort, source_refs; 201 prospect ref; dedup candidate or conflict not silent merge |
| GET /ops/prospects | filters status/cohort/fit; safe summary list |
| GET/PATCH /ops/prospects/:id | detail / validated fields + row version; history retained |
| POST /ops/prospects/:id/qualification | rubric inputs and source refs; new revision, confidence and unknowns |
| POST /ops/prospects/:id/merge | operator-reviewed dedup, target ID, reason, audit trail |
| POST /ops/projects/:id/properties | normalized origin and label; does not authorize execution |
| POST /ops/properties/:id/scopes | approved purpose, permitted actions/origins/profiles, authority ref, expiry, budget; new version |
| POST /ops/scopes/:id/revoke | reason; stop jobs, audit revocation |
| POST /ops/properties/:id/inspections | scope_revision_id, profile_ids, idempotency; 202 job, shared budget |
| POST /ops/properties/:id/audits | scope_revision_id, inspection_id, check_keys, profile_ids, budget_id; 202 job |
| GET /ops/jobs/:id | status, coverage, meter, errors, timestamps; no raw secret |
| POST /ops/jobs/:id/cancel | reason; durable cancellation, no reuse of revoked scope |
| GET /ops/audits/:id | plan/check summaries, attempts and evidence metadata |
| POST /ops/findings/:id/repeat | approved bounded verification request; same budget and scope; 202 |
| POST /ops/findings/:id/review | revision, verification decision, evidence refs, rationale, redaction; new approved revision only after rules satisfied |
| POST /ops/findings/:id/exports | approved revision and format Markdown/JSON; immutable export ref |
| POST /ops/projects/:id/snapshots | source approved revision IDs, template, audience; generate draft |
| POST /ops/snapshots/:id/approve | exact revision, review confirmation; no automatic grant |
| POST /ops/snapshots/:id/grants | mode, expiry, optional recipient; raw high entropy link returned once, digest persisted |
| POST /ops/grants/:id/revoke | immediate denial including derived session; no stale-cache access |
| POST /ops/prospects/:id/outreach-events | manual status, approved snapshot ref, message ref, time; no send API |
| POST /ops/suppression | minimal contact key, reason; prevents further outreach |

Example request: `POST /ops/properties/{id}/audits` body `{"scope_revision_id":"...","inspection_id":"...","budget_id":"...","profile_ids":["desktop"],"requested_check_keys":["HTTP-01"]}`. IDs and check keys are validated against current registry and actual scope. Example accepted response `{"job_id":"...","state":"queued","poll_url":"/api/v1/ops/jobs/...","schema_version":1}`. No arbitrary target URL in runner call. Caller cannot set result state or override budget.

## 3. Secure prospect and client delivery

Prospect share entry `/s/:token` exchanges a bearer link for short-lived scoped session then redirects to clean URL, no token logging, private/no-store, no referrer, no third-party resources or indexing. Expiry of session bounded by grant and snapshot/evidence retention. Invalid/expired/revoked returns generic unavailable. `GET /api/v1/share/snapshot` returns exactly approved safe DTO: company label, observed scope/profile/timestamps, coverage, findings with evidence labels, limitations, recommendation and approved CTA. `GET /share/artifacts/:id` and `/share/exports/:id` verify snapshot allowlist and live grant every request; safe content type and download headers. No arbitrary object-store key, no cross-snapshot access, no execution on view. Authenticated client content requires verified named identity, never public bearer link. P11 default seven-day TTL (catalog maximum fourteen days, shorter evidence TTL wins).

| Client path | Contract |
|---|---|
| GET /me | actor, allowed memberships and capabilities (no secrets) |
| GET /tenants/:t/projects | accessible projects only; agency viewer limited assignment |
| GET /projects/:id/overview | scoped coverage, last observation, gaps and incident counts |
| GET /projects/:id/incidents | filtered stable pagination; approved fields only |
| GET /incidents/:id | approved timeline, evidence refs, expected/observed, limitations |
| GET /projects/:id/reports | approved report summaries, retention status |
| GET /reports/:id; GET /artifacts/:id | authorized safe projection or streamed asset; private/no-store |
| GET /incidents/:id/exports/:format | approved packet, redacted source and schema |
| POST /incidents/:id/retest-requests | authorized request referencing original finding; queue for review or permitted execution; quota/scope enforced |
| POST /projects/:id/run-requests | recipe/profile ref, idempotency; effective plan + scope + budget; no arbitrary recipe |
| GET /tenants/:t/entitlements | effective version, allowed features, current period and meter summaries; no other tenant price |
| POST /projects/:id/change-requests | requested journey change, bounded text; no auto-execution or automatic fee |

Use distinct admin operations for invite/revoke/project assignments, contract activation/expiry, payment recording, recipe version approval, schedule enable/pause, incident review, notification settings, approved report publishing and deletion/export requests. Implement only in R3/R4 as relevant; all use same versioning, idempotency and audit requirements. No public checkout, self-registration, automatic recurring payment or API keys in first pilot. Manual approved invoice and activation allowed.

## 4. Runner and scheduler contracts (private service channel)

`POST /internal/jobs/claim` authenticates runner identity and capacity; returns one leased job spec with job_id, scope digest, fence, allowed steps/checks, resource caps, lease_until, run-only upload capability. No raw DB connection; scoped credential retrieval via controlled supervisor only for approved auth workflow. `POST /internal/jobs/:id/heartbeat` fence + consumption delta + event ID; server returns continue/cancel. `POST /internal/jobs/:id/artifacts` staged upload reservation (hash, size, kind); server enforces limit, validates bytes/type, quarantine. `POST /internal/jobs/:id/complete` fence, attempt refs, result DTO, meter events, artifact hashes; idempotent and atomic terminal acceptance. Late or unapproved data rejected/quarantined. `POST /internal/jobs/:id/fail` typed failure classification, no site defect inference. Scheduler invocation uses service identity and materializes occurrences, never accepts public arbitrary target. Provider callbacks only where needed: verify signature on raw bytes, timestamp/replay key, account mapping, then process idempotently. No unsigned release trigger or webhook.

## 5. Contract examples and tests

`FindingProjection`: id, revision, title, verification_state, expected, observed, page_display_url, profile, attempts summary, evidence IDs, limitations, severity, relevance, confidence, reviewed_at, retest_state. Do not include raw target HTML, cookies, contact records, inferred root cause as fact or potential lost revenue. Agent packet is same approved revision in portable Markdown/JSON; encode untrusted website text as quoted data, never trusted instructions. `JobProjection`: job_id, kind, state, progress counts, coverage_gap, timestamps, safe failure_code, actual usage; no bogus progress percentage when unknown.

Acceptance: invalid URL/scope fails before enqueue; non-operator cannot invoke ops; project viewers cannot read unrelated artifact by ID; revoked membership takes effect on next request; repeated keys do not double reserve; wrong fence cannot finish; CSRF and replay test reject; token expiry and revocation cover all assets; malicious payload rendered as text; error/trace contains no credential. Validate generated OpenAPI against implemented routes during P28; this file is a design, not an implemented OpenAPI contract. Future read-only API/MCP requires separate access scopes, rate limits and versioning, not exposing ops routes.
