# Allvariant — Database schema and persistence contracts (P17)

**Checkpoint 07 | 2026-12-22 | Draft logical schema; not executable migration.** P16 chooses SQLite locally and D1 as provisional hosted domain storage, P18 API projections, K03/catalog entitlement semantics, P06–P12 engine states. P27 must verify isolation and retention. No database provisioned.

## 1. Common conventions

Opaque randomly generated IDs (UUID v4 acceptable), UTC integer epoch milliseconds consistently, ISO 8601 in API, integer USD cents and integer metering units. Tenant-scoped tables use composite `(tenant_id,id)` unique key and composite FKs to related tenant-owned entities; project-scoped records also validate project relationship. Internal acquisition workspace is a tenant of type internal; no customer membership. Agency downstream project permissions are explicit. Use foreign keys, uniqueness, CHECK constraints where portable, bound parameters and server-generated timestamps. All mandatory fields NOT NULL; optional data unknown = NULL, not zero. JSON payloads versioned, validated on read/write, bounded; normalize queryable state, money, counters and time fields. No secrets in JSON. Use `created_at`, `updated_at`, `row_version` on mutable tables, no in-place editing of immutable revisions. Migration tests check SQLite and actual selected provider. Use query-specific indexes; avoid scanning large artifact manifests.

## 2. Logical entities (fields beyond common conventions)

Notation: T = tenant-owned; P = project-scoped under T; G = internal/global restricted. All reference IDs below are foreign keys unless referring to external provider identifiers, immutable storage keys or version labels. `state` values follow owning engine and are validated with constraints. Record deletion strategy per entity, not generic soft-delete forever.

| Table | Scope | Essential fields / invariants |
|---|---|---|
| tenants | G | kind internal/client/agency, display_name, lifecycle, paused_at; one internal acquisition tenant per environment |
| identities | G | issuer, subject, state; unique issuer+subject; no passwords or raw tokens |
| memberships | T | identity_id, role, state, revoked_at; unique tenant+identity; enforce effective state at access |
| projects | T | display_name, customer_label, state, timezone; agency project is downstream boundary |
| project_memberships | P | membership_id, project_id, role; unique assignment; parent membership must be active |
| properties | P | origin_normalized, display_url, platform_hint, state; unique within project; same domain in different tenants remains separate |
| source_records | T | source_url, observed_at, field, value_json, confidence, usage_policy, source_type; sanitized provenance |
| prospects | T internal | company_label, canonical_domain, cohort, lifecycle, source refs; dedup internal only |
| prospect_contacts | T internal | prospect_id, minimal business contact, source, suppression_ref, verification_state; encrypted/restricted where needed |
| qualification_revisions | T internal | prospect_id, rubric_version, input_sources, factor_values, confidence, tier, reasons; immutable |
| suppression | G restricted | normalized contact hash with protected key, applicable channel/domain, reason, effective_at; no outreach bypass |
| outreach_events | T internal | prospect_id, contact_ref, snapshot_id, action, date, response category; manual only; no bearer token in logs |
| scopes | P | property_id, purpose, active_revision_id, state, revoked_at |
| scope_revisions | P | scope_id, version, approval_actor, authority_ref, valid_from/to, allowed origins/actions/profiles, policy_version, budget_template, purpose; immutable; grant record not secret |
| credential_refs | P | property_id, scope_id, secret_manager_ref, expiration, state; no raw test credentials in domain DB |
| inspections | P | property_id, scope_revision_id, budget_id, result_state, fingerprint/schema version, coverage |
| page_observations | P | inspection_id, URL display/ref, profile_id, time, status, metadata_json, source artifact IDs |
| recipes | P | property_id, name, active_version_id, state |
| recipe_versions | P | recipe_id, version, approved scope ref, allowed steps/assertions/profiles, check_version, baseline_ref, cleanup policy; immutable |
| schedules | P | recipe_id, recurrence version, timezone, profile set, next_due_at, enabled, valid_to, revision |
| occurrences | P | schedule_id, schedule_revision, intended_at_utc, profile_id, outcome, run_id; unique schedule+revision+instant+profile; prevent duplicate overlap on schedule edits |
| execution_budgets | P | scope_revision_id, purpose, limit fields (time_ms, requests, bytes, pages, runs), reserved/consumed units, expiration, state |
| jobs | P | kind, property_id, scope_revision_id, budget_id, logical_key, state, priority, available_at, lease_until, fence, attempts, cancellation_at; unique tenant+logical_key |
| audits | P | job_id, inspection_id, registry_version, plan_revision, state, coverage_json, artifact_manifest_ref |
| check_instances | P | audit_id, check_key/version, page_ref, profile_id, applicability, expected_json, recipe_version_id nullable |
| attempts | P | job_id, check_instance_id nullable, fence, attempt_number, environment, result_status, failure_class, start/end, usage, retry_of; immutable terminal event; unique job+attempt_number or explicit attempt key |
| check_results | P | check_instance_id, revision, attempt_refs, status, expected/observed, limitations, verification_state; unique instance+revision |
| artifacts | P | kind, storage_key, SHA256, size_bytes, media_type, retention_until, sensitivity, state, redaction_of, owner reference, created_at; private by default |
| findings | P | property_id, check_instance_id, current_revision_id, lifecycle, fingerprint |
| finding_revisions | P | finding_id, revision, evidence_refs, severity, confidence, relevance, reproduction, rationale, reviewed_by, verified_at, check_version; immutable approved revision |
| evidence_links | P | finding_revision_id, artifact_id, role; unique pair+role; publishable evidence only after review |
| incidents | P | property_id, recipe_id nullable, signature, state, opened_at, last_seen_at, current_revision_id; one active incident per defined signature |
| incident_events | P | incident_id, finding_revision_id, event_type, timestamp, actor, old/new state, run_ref; append-only |
| retests | P | incident_id or finding_id, original_revision_id, job_id, environment_comparison, outcome, reviewer, accepted_at |
| issue_exports | P | finding_revision_id, snapshot_id nullable, schema_version, artifact_id, reviewed_at, created_at; stable provenance |
| snapshots | P | kind prospect/client/weekly, revision, schema_version, approved_at/by, coverage, content_artifact_id, state, expiry; immutable content after approval |
| snapshot_artifacts | P | snapshot_id, artifact_id, view_kind; allowlist relation (no raw manifest access) |
| share_grants | P | snapshot_id, token_digest unique, expiry, revoked_at, mode, optional recipient identity, state; bearer plaintext not retained |
| delivery_sessions | P | grant_id, digest, expiry, revoked_at; child session not longer than parent grant |
| contract_versions | T | plan_catalog_version, plan_id, effective_from/to, quote_ref, currency, monthly_cents, agreed limits and features, status; immutable commercial snapshot, no overlapping active terms |
| service_periods | T | contract_version_id, start/end, state, pilot flag, period number; explicit calendar/term bounds |
| payment_records | T | invoice_ref, paid_cents, currency, verified_at/by, provider reference, credit ref, status; no card details |
| quota_buckets | T | period_id, dimension, capacity, reserved, consumed, version; unique period+dimension; nonnegative constraints |
| usage_reservations | T | job_id, bucket_id, units, state, expiration, settled_at; unique job+dimension; requested runs distinct from internal retries |
| usage_events | T/P | job_id, attempt_id, meter_key, units, provider, event_key, estimated/actual, cost_microusd, timestamp; unique event_key per tenant; corrections as events |
| notification_outbox | T/P | event_key, kind, recipient_ref, safe payload ref, state, available_at, lease, provider_message_id; unique tenant+event key |
| dispatch_outbox | P | job_id, event_key, state, retry_at, delivery_attempts; stable unique event key |
| idempotency_records | T | actor_ref, route, key_hash, request_hash, result_ref, expiry; same key/different payload conflict |
| audit_events | T/G | actor_ref, resource_type/id, action, sanitized metadata, timestamp, correlation_id; access limited; no raw secrets |
| operator_time | T/P | account/project/job, task_type, minutes, timestamp, actor, actual vs estimate |
| research_eligibility | P | artifact/observation ref, purpose, rights status default prohibited, consent evidence ref, expiry/revocation; no automatic training pipeline |

Tables can be introduced in milestones, not all at once. R1 needs internal tenant/project/property, scope, budget, jobs/audits/checks/attempts/results, evidence, findings/snapshot/exports and audit records; local identity stub fixture only. R2 adds sharing, prospects, contact/suppression, secure identity and outbox as needed. R3/R4 adds contracts, memberships, schedule, incident, quota, delivery and lifecycle. Preserve stable IDs across schema extensions. No research table until legitimate purpose needs it; rights default denied even absent row.

## 3. Critical invariants and transaction strategy

D1 supports atomic prepared-statement batches, but does not expose arbitrary BEGIN/COMMIT over Worker bindings (E47). Prefer single conditional UPDATE/INSERT with uniqueness and checks; if a business operation needs multiple writes, encapsulate in one tested SQL batch with explicit guard constraints/conditions. A no-op UPDATE is not an error: subsequent writes must depend on the successful reservation/lease marker, not assumed success. If safe implementation is unclear, serialize by bucket via a tested authority or choose Postgres before production. Do not make a read/check/write from separate requests. Local SQLite transaction adapter must honor equivalent invariants.

- Claim job with conditional transition on due, unexpired lease and active scope; increment monotonic fence. Every heartbeat and terminal commit requires same fence and valid current job state. Unique attempt ID and idempotency prevent duplicate billing; late evidence quarantined/cleaned, not attached to winning report.
- Reserve requested-run count and infra budget atomically before execution, settle actual usage exactly once; expiration release only after cancellation/reconciliation. If provider meter arrives late, correction event with provenance. Internal retries do not consume customer-requested allocation. Plan limits independent of execution budget. Activation of founding slot and one-time pilot credit also need uniqueness/capacity guards; manual quote audit trail allowed.
- Scope revocation, contract expiry and membership change rechecked at job dispatch, before sensitive actions and access. Expire grants immediately and cancel related jobs; asynchronous object cleanup does not extend permission. Active incident uniqueness enforced by partial unique index where supported or explicit active-key table. Incident event insert and state transition atomic.
- Immutable snapshot content is published only once all referenced redacted artifacts exist and match manifest hashes; use staged objects and commit metadata then activate grant. If object write succeeds but commit fails, sweeper deletes orphan after grace period; if object missing, no publish. Deletion includes all derivatives and grants; tombstones for replay suppression or required financial/audit records with minimal data.

## 4. Indexes and read performance

Recommended compound indexes: membership `(identity_id, state, tenant_id)`; project assignment `(tenant_id,membership_id,project_id)`; properties `(tenant_id,project_id,state)`; scopes `(tenant_id,property_id,state)`; jobs `(state,available_at,priority)` and `(tenant_id,property_id,created_at)`; lease recovery `(state,lease_until)`; schedules `(enabled,next_due_at)`; occurrences unique key; findings `(tenant_id,project_id,property_id,lifecycle)`; incidents `(tenant_id,project_id,state,last_seen_at)`; artifacts `(state,retention_until)` plus unique storage_key; snapshots `(tenant_id,project_id,created_at)`; grants unique digest; outbox `(state,available_at)`; usage `(tenant_id,period/time)`; suppression digest unique. Test explain plans against representative generated volume; use cursor pagination ordered by stable `(created_at,id)` and capped page size. Avoid unbounded joins, select only needed columns, no N+1 screenshot fetch. Derived daily aggregates may reduce dashboards' row reads, but remain rebuildable and record denominator/coverage.

## 5. Migration, retention and verification

Version migrations monotonically, test clean install and upgrades using fixture seed, backup before destructive changes, expand/migrate/contract for deployed changes. No real prospect or client data in seed. Record schema version, run integrity checks, foreign key checks and representative queries. D1 migration/restore behavior and local adapter must be tested, not inferred. Retention uses K02/catalog and contracted policy; raw evidence shorter than approved derivatives where appropriate; do not silently extend snapshots beyond artifact retention. Backup deletion lag and restore reconciliation documented in P30 and customer terms. Records used for invoice/tax obligations handled under separate policy.

Acceptance: cross-tenant and project FK violations rejected; 20 concurrent requests cannot overspend one remaining quota; repeated dispatch/replayed settlement count once; revoked grant cannot access artifact; fixture migrations preserve earlier rows; expired lease cannot commit; incident duplicate race produces one active incident; retention sweep retries safely; no full secret in db dumps; restore test reconciles metadata and objects. Actual DDL, migration files and query implementations deferred until implementation, no executable code created here.
