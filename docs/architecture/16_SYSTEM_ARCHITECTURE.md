# Allvariant — System architecture (P16)

**Checkpoint 07 | 2026-12-22 | Proposed architecture; not implemented.** Read P01–P12, agent handoff addendum, K03 and P17–P21. Security P27 and testing P28 are release gates. Build the smallest vertical slice first. No deployment, paid provider account or integration is authorized by this document.

## 1. Architectural decision

A TypeScript modular monolith for the control plane, plus an isolated browser execution boundary. One repository, not one process for every trust level. Node.js LTS + Playwright on a controlled local runner for R1; React/Vite for web views, Hono for HTTP adapters, Zod for boundary schemas, SQLite for local domain records. Prefer a Cloudflare Workers/D1/R2 control plane for the first hosted version if compatibility tests pass; Supabase Auth is the preferred managed identity candidate for hosted named users, not a second domain database. Browser execution remains separate from web requests and database credentials. Managed Browser Run is a candidate, NOT a verified safe runner. A dedicated isolated Linux runner with controlled egress is the fallback. Do not use full cloud infrastructure for the first fixture proof.

Why: HTTP/control operations are short and cheap, browser runs are slow, variable and untrusted. Separating them gives cancellation, predictable budgets and fewer credentials in the execution environment. Modular monolith avoids premature service mesh, Kubernetes, Kafka or microservices. D1 is SQLite-like but not a drop-in identical runtime; provider adapters and transactional contract tests are necessary. If D1 cannot implement critical atomic invariants cleanly, adopt managed Postgres (Supabase candidate) before production, not a fragile distributed workaround. Use one authoritative database per environment.

## 2. Topology and trust boundaries

```text
Operator UI / Client UI / Prospect snapshot view
                  | HTTPS (same origin)
      Hono control plane + authorization + schemas
          |         |          |           |
       metadata   private   job/outbox   identity adapter
       database   artifacts     ledger      (hosted)
                     |          |
              scoped delivery   scheduler / dispatch
                                |
                       isolated runner supervisor
                         |             |
                private job channel    isolated Chromium process
                                      | restricted egress gateway
                                      | permitted target network
```

Browser target is hostile input. Never connect Chromium to privileged control plane networks, local machine resources, metadata endpoints or databases. The supervisor, not page code, receives short-lived run-scoped credentials; browser process has no credentials except a specifically approved test session for an authorized recipe. Browser traffic only through policy-enforcing network boundary, default deny direct networking, including DNS, alternative protocols and private networks. Supervisor uses separate authenticated channel for claim/heartbeat/results. Control plane owns final authorization and rechecks on dispatch, result acceptance and publication. A public URL validation function alone is not adequate. Network and isolation tests must demonstrate protection of redirects, nested requests, WebSockets, DNS changes, service workers, downloads and state-changing requests. See P27 later. Fail closed if isolation cannot be demonstrated. No external target running from developer laptop until those gates pass.

Local R1: bind control plane to loopback only; separate explicit fixture profile with isolated local fixture server and exact allowlisted endpoints; no general private-address exception, no production credentials, no external access. R2: same core interfaces and checked environment profile; sharing service can be deployed separately from operator runner. R3/R4: dependable always-on control plane and runner, identity, secure artifacts, delivery, monitoring and backups. Local laptop is not a recurring service uptime strategy.

## 3. Module boundaries and contracts

| Module | Owns | Does not own |
|---|---|---|
| Prospect | Accounts, source observations, qualification revisions, suppression | Scan permission or final findings |
| Policy | Authorization scope, safety rules, purpose, effective budget, revoke/pause | External I/O or UI overrides |
| Website intelligence | Canonical URLs, permitted surfaces, platform hypotheses, observation plan | Unbounded crawling |
| Audit | Versioned check registry, plan, check instances, outcomes | Publishing or commercial scoring |
| Runner | Leased execution, bounded observations, actual resource usage | Tenant decisions, direct DB writes, arbitrary scripts |
| Evidence | Artifact manifest, hashes, redaction, verification attempts and reviewer decision | Financial loss inference |
| Scoring | Explainable fit/severity/relevance, coverage and confidence | Permission or final approval |
| Demo/report | Immutable public-safe snapshots and scoped delivery grants | Live target scanning on view |
| Remediation | Portable issue packet, linked retest and acceptance record | Source code mutation in current scope |
| Monitoring | Schedules, occurrences, recipes, incident lifecycle | Automatic scope expansion |
| Entitlements | Effective contract version, limit reservation, allowed features | Price generation by AI |
| Delivery | Notification outbox, redacted templates, recipient preferences | Bulk prospect outreach |
| Operations | Audit logs, budgets, health, review queues, support time | Bypass of policy or privacy controls |

Domain code takes typed inputs and returns explicit outcomes, no implicit global state. Use ports (`RunStore`, `PolicyEvaluator`, `ArtifactStore`, `Runner`, `IdentityVerifier`, `NotificationSender`, `Clock`, `BudgetLedger`) with provider adapters. Separate read models from writes only logically; no CQRS infrastructure needed. Version check definitions, policy, recipe, report renderer and schemas; a historical run remains interpretable after upgrades. AI adapter is optional; no dependency in permission, scoring arithmetic, assertions, quota or publishing decisions.

## 4. Acquisition data flow (AV-A01–A14)

1. Operator imports a business with source provenance; dedup and qualification do not trigger any scan. Create an approved, time-limited property scope and shared budget.
2. Policy checks source access and action boundaries. Compile inspection plan, profile(s), check versions and one combined envelope (P07/P08). Enqueue stable logical job. Reserve budget atomically before handing work to the runner.
3. Runner performs only leased scope, meters actual consumption and returns sanitized observations plus quarantined evidence. Persist each attempt, not only successful output. Policy denial, challenge and timeout have distinct statuses. Worker never decides a business is vulnerable or confirms a defect.
4. Evaluators produce deterministic outcomes; reviewer requests a bounded eligible repeat if needed. Verification attaches corroboration and redaction decisions. No finding may be published as confirmed without P09 conditions.
5. Derive severity and commercial relevance from separate fields; generate immutable snapshot from approved findings, report coverage, limitations and honest next steps. Review snapshot separately. Export Markdown/JSON using same approved revision. Grant issued only on approval; access checks on every asset. Reading report doesn't trigger scans.
6. Record manual outreach and opt-out; no email autopilot. Measure time and cost per useful report, reply and payment, not speculative lead value.

## 5. Paid delivery and remediation flow

Written authorization, confirmed payment, contract version and agreed recipe produce an active service scope. Scheduler materializes UTC occurrences according to P12, with unique occurrence keys. A short dispatch transaction creates logical job and reservation; outbox ensures durable delivery. Queue message contains only identifiers and schema version. Consumer fetches job from authority, claims lease with fencing token, rechecks current scope and entitlements, performs bounded execution, uploads evidence through restricted API and commits terminal result. Duplicate deliveries or late stale workers cannot overwrite winner. Cancellations revoke lease and stop runner; consumed usage retained.

Incident grouping uses deterministic signature over property, journey/check, environment and expected failure class; exact grouping and transitions in P12. Review confirms customer-facing failures; internal platform errors are coverage gaps. Customer/developer receives issue packet; fixes occur in their own tools. Operator schedules an independently authorized retest linked to original evidence and assertion version. Compare before/after; blocked retest remains inconclusive. Do not silently weaken a failing assertion. Recovery/recurrence recorded in history. No GitHub writes, auto-deploy, or autonomous patching for current release. A later read-only integration can reuse approved issue API with new authorization review.

## 6. Consistency, security and failure behavior

- Database is source of truth; queue is delivery mechanism, object store is content-addressed private evidence, not authorization source. DB outbox and idempotency prevent double jobs or notices. Use compensating cleanup for orphaned objects, not cross-provider transaction assumptions.
- All tenant-owned entities carry tenant and project relationships. Internal workspace is separate from customer tenancy; copy only approved projection on conversion. Snapshot routes return allowlisted DTOs, never raw database objects. Access decisions use live membership and grant state, not merely JWT claims or unguessable IDs.
- No user-supplied code, HTML templates, raw Playwright snippets or arbitrary LLM tool calls run in production. Target text is untrusted data; sanitize displays and agent packets, mark provenance. No customer data for training by default.
- Failure taxonomy: site assertion mismatch vs access denial/challenge vs provider/runner outage vs instrumentation uncertainty vs budget/policy stop. Only completed assertions can pass; no falsely green dashboards on missed jobs.
- Global kill switch and per-tenant/property pause; new runs denied before allocation; active work canceled best effort with hard timeout, stale result fenced. Backpressure and bounded retry, no catch-up storms. Restore from backups then reconcile external objects and orphaned jobs; do not restart canceled or expired scope.

## 7. Architecture acceptance and future options

R1: AI disabled, fixture suite produces reproducible issue and report, no real target. R2: forbidden connections zero in adversarial controlled tests; approved report private/revocable; review and export proven. R3/R4: atomic quotas, auth, lease recovery, delivery dedupe, retention and offboarding; measure actual costs and support. Trace to AV-A/B/C/N in P02. P28 owns executable tests. P29/P30 own operations and deployment. No certification or availability SLA inferred from architecture.

Preserve structured observations and versioned execution context for future benchmark research, not automatic model-training data. Later API/SDK/MCP, alternate providers, specialized classifiers or browser infrastructure reuse these boundaries only if commercial demand and rights exist. Start with a single region and one runner slot; scale concurrency based on measured queue delay and utilization. Architecture is a proposed decision, not a reason to postpone the first paid engagement.
