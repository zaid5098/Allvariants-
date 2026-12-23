# P27 — Security and privacy architecture

**Version:** 0.1-draft | **Date:** 2026-12-22 | **Owner:** security/engineering | **Status:** requirements, not audit results

Read P16–P21, P07–P12, K03 and P28. The supplemental AI/security research is missing from this checkout. This document owns security invariants and release gates. The supplied 63-item checklist is preserved below as a coverage register. OWASP ASVS 5.0.0 provides a broader verification reference (E55); this is not an ASVS certification or a promise of complete protection. No application code or production configuration exists to audit yet.

## 1. Scope, assets and attacker model

Allvariant handles arbitrary third-party web content, browser execution, private reports, customer identities, authorization scopes, credentials for approved journeys, contact records, invoices, entitlements, and potential AI input. A malicious target page, untrusted prospect, compromised tenant, curious downstream agency user, stale worker, compromised dependency or careless operator may cross a trust boundary. Treat page text, DOM, screenshots, redirects, files, tool responses and model output as untrusted even when the customer owns the domain. Customer-controlled code or documents are not trusted merely because they arrive via a paid account.

| Boundary | Asset/abuse | Required control |
|---|---|---|
| Internet → control plane | Unauthorized execution, abuse, account takeover | authenticated server-side policy, rate limit, explicit scope and quotas |
| Runner → network | SSRF, private network access, target abuse | independent egress boundary, approved destinations/actions, hard budgets |
| Runner → control plane | stolen worker credentials, fabricated completion | one-job capabilities, fences, schema validation, staged artifacts |
| Tenant → tenant | private data leakage, shared resource denial | composite ownership checks, isolated sessions, per-tenant quota |
| Evidence → viewer | script execution, sensitive data exposure | quarantine, safe projection, review, private authenticated delivery |
| Content → AI → tools | prompt injection and exfiltration | no authority in content, tool-deny default, independent policy |
| Developer → CI → production | supply-chain compromise, leaked secrets | reviewed revisions, least privilege, secretless build where possible |
| Operator → customer | accidental disclosure or unsafe approval | named identity, explicit review, audit trail, revocation |

Security of Allvariant is mandatory. Selling security audits of other people's systems is NOT included in MVP. No unauthorized vulnerability probing, credential testing, payment execution or exploitation. Public availability does not establish permission for automated access or state-changing actions. P07 source-policy approval and P12 explicit customer authorization are distinct from technical connectivity. Stop on challenge, revocation or scope conflict, not bypass.

## 2. SEC-01 — target and execution isolation (R1/R2 blocker)

Use a separate sandboxed runner for untrusted browsers. BrowserContext is useful for state isolation but cannot substitute for process/OS/network isolation (E56–E58). No production secrets, host mounts, Docker socket, internal DB, admin APIs or broad cloud credentials inside the browser container. Maintain browser patch cadence, supported OS, non-root execution, sandbox enabled, resource limits and ephemeral filesystem. The supervisor handles scoped control-plane communications outside the browser's network/credential context. A local runner that cannot enforce equivalent isolation may execute controlled fixtures only. Do not deploy a managed browser until P28 proves the required controls; fallback to dedicated isolated runner, never a weaker unapproved execution path.

- Require scope revision, authorized purpose, explicit action class, destination policy, expiry, profiles, permitted checks, request/time/concurrency budgets and cancellation token. Validate before queueing, at lease, at each sensitive step and upon result acceptance. Revocation cancels queued jobs and stops in-flight work as soon as enforcement permits; stale results quarantined. Record stop reason and coverage gap.
- URL parser accepts canonical HTTP(S) origins only, approved ports, no credentials embedded in URLs. Reject malformed/ambiguous inputs, private/internal/special-use networks, cloud metadata, loopback, link-local, multicast, reserved and IPv4-mapped/IPv6 equivalents. DNS resolution and actual connection destination must both satisfy policy; revalidate redirects and resolved addresses. Do not trust a one-time URL check. Egress proxy/firewall must enforce connection policy independently of Playwright interception (E56). DNS rebinding, redirects, subresources, WebSockets, browser background requests and service-worker paths require coverage; block unsupported paths. No direct outbound access outside the gateway.
- Public audit requests must use bounded low-impact reads to approved public paths. Do not submit forms, add items to live carts, create accounts, click destructive links, enumerate hidden routes or bypass robots/terms/access restrictions. GET is not proof of no side effects; restrict navigation to approved paths and stop on ambiguous actions. Block downloads and unnecessary third-party calls. Use explicitly agreed safe dependency origins where needed; record degraded rendering when blocked. Never treat a policy-denied resource as a confirmed site defect.
- For authorized recurring tests use approved named recipes and, preferably, staging/test accounts and synthetic records. State-changing actions need separate written authorization, cleanup and effects assessment. Disallow real charges, unsolicited messages, destructive operations and credential sharing. Never accept arbitrary user-supplied executable scripts into the production runner. Recipe DSL/check registry is validated and versioned.
- Budget at supervisor and control plane: requests, bytes, page count, wall time, concurrency, artifact size, retries, optional AI tokens. Fail closed if policy/budget unavailable. Browser kill on deadline; prevent orphaned processes and out-of-scope follow-up. No unlimited recursive discovery. Job-scoped upload capability cannot fetch other jobs' data; heartbeat/complete use active fence.

Provider proof: capture runner/network configuration digest, independent test logs and attempted versus actual outbound connections using controlled fixture networks and canary endpoints. Show no connection across forbidden boundary, not merely a UI error. Egress controls must apply to artifact retrieval and URL-based imports too. Production testing against third parties is not the way to verify these controls.

## 3. SEC-02 — identity, authorization and account lifecycle (R2/R3)

Use provider-backed identity; do not invent password/JWT cryptography. Supabase Auth is a candidate, not enabled. Verify issuer, audience, signature, expiry, permitted algorithms/key rotation; map stable issuer+subject to server-side membership. Live role/project assignment overrides stale claims. Browser sessions use Secure/HttpOnly cookies, appropriate SameSite policy, CSRF protection for state changes and session renewal/revocation. Restrict origins and credentialed CORS; do not accept arbitrary redirect URIs. Generic authentication and recovery messages avoid enumeration. MFA for owner/operator and critical GitHub, hosting, email/domain accounts before real customer data; verify provider support and recovery workflow. Enforce reauthentication for sensitive grant, credential or account changes where supported.

Roles: owner, assigned operator, tenant admin, project viewer, agency downstream viewer, isolated prospect share grant, worker. Deny by default. Owner global actions are explicit and audited, not an implicit bypass in every route. Project viewers cannot invoke operator routes or inspect prospect leads. Agency A's customer cannot see Agency A's other downstream projects. Every entity lookup, artifact, report, search, export, meter and notification uses tenant+project scope derived from server membership; never trust user-supplied tenant or owner fields. Use composite FKs and scoped SQL; D1 lacks Postgres RLS, so service-layer predicates and negative integration tests are mandatory. If Supabase/Postgres used, RLS plus server-side checks; service-role keys confined to server. No broad DB access from browser. Admin overrides require reason, bounded authority and audit trail; cannot override authorization or egress.

Expiry/cancellation/downgrade stops execution at effective time while preserving only agreed safe read access. Membership removal and grant revoke take effect on next access including derived sessions. Log who approved what version, scope, and expiration; store no secret in logs. P17/P18 own exact entity and route names. K03 owns plan entitlements; backend and runner enforce atomic reservation, not frontend pricing UI. No fee from internal retry or provider failure.

## 4. SEC-03 — evidence, private demo and artifact safety (R2)

Raw evidence is private quarantine. Store only needed material; prefer screenshot region, sanitized error category, expected/observed result and reproduction context. Default no raw response bodies, full DOM dumps, HAR, cookies, auth headers, localStorage, customer forms or user-specific content. Capture traces only when justified, scoped and redacted; disable if secrets cannot be excluded. Treat screenshot redaction as a separate visual review, not just regex. Hash artifacts and record capture/check version, run, profile and approved derivative. Raw and published objects separate; enforce size/type checks, safe image transcoding where supported, no active HTML/SVG or executable attachment delivered inline. Never embed raw target DOM in Allvariant pages. Markdown rendered with raw HTML disabled; escape data in HTML, URLs, CSV and PDF; prevent spreadsheet formulas from prospect text. Report generator cannot fetch arbitrary remote resources.

Share grants use cryptographically random high-entropy bearer token, digest stored, exact immutable approved snapshot, seven-day default and maximum fourteen days subject to evidence expiry (D037). Token exchanged for bounded scoped session; no token in telemetry, email previews or referrer. Clean redirect, no-store, noindex and no third-party analytics/resources; noindex is not access control. Require live grant and snapshot/artifact allowlist on every access; revoke derived session and prevent cached access; no public buckets or long-lived direct signed links that defeat revocation. Use a separate authenticated client portal for sensitive evidence. If a link is forwarded, bearer possession permits access until expiry; disclose this limitation and use named-recipient authentication for sensitive material. Demo cannot start scans or expose full unreviewed findings. Public share, screenshots and agent export use identical approved claim set; no invented losses, root causes or capabilities.

## 5. SEC-04 — data handling, secrets and rights

Data classification: public reference (still subject to rights/purpose), prospect business contact (restricted), customer operational data (tenant confidential), secrets (never exported), approved share derivatives (limited recipient), synthetic fixture (safe unless accidentally populated), research-approved (separate rights record). Store minimum needed, with purpose, source, owner, retention expiry and access scope. P11/K03/catalog own commercial retention ceilings; privacy or customer deletion may shorten them. Expired artifact links show unavailable, not regenerate content silently. Retain deidentified aggregate operational counters only after reviewing reidentification risk. No customer data training, embeddings sent to unapproved providers or cross-tenant pooling by default.

Secrets server-side in approved environment/secret manager; no frontend variables with confidential values, no full secrets in logs, errors, source maps, demos or agent packets. Least-privilege separate dev/staging/prod credentials; test accounts limited to agreed environment. Use ephemeral scoped retrieval at run time and tear down after each run. Do not persist browser storage states in source control. Rotate leaked secrets immediately (revocation first), audit access, remove references, coordinate history rewrite only with approval and verify rotation separately. Encrypted transport, private storage and provider-backed encryption at rest required; consider field-level encryption for sensitive credentials with separate key handling. Verify configuration manually, do not assume provider branding equals security.

Deletion and export process: authenticated request, verify authority, freeze export scope and revoke relevant access, delete active records/objects/cache/derived artifacts and queued work per agreement, document backup expiry and legal holds. Test restore cannot silently resurrect revoked grants or deleted active data; replay tombstones/revocation state before serving. Maintain suppression list minimally where legally necessary. Actual policy, retention of invoices and cross-border obligations require later legal review; P27 is engineering guidance, not privacy policy/DPA.

## 6. SEC-05 — application and supply-chain controls

Validate inputs server-side with strict schemas and size/count bounds; parameterized SQL; avoid dynamic SQL identifiers except enumerated safe options. Reject mass assignment, path traversal and unexpected file types. Safe contextual escaping; CSP, HTTPS/HSTS when deployment validated, frame restrictions, content-type protection, referrer/permissions policies and minimal CORS. No raw stack traces to client; sanitize telemetry. No frontend-only payment or admin checks. Use signature verification over raw webhook body, timestamp/replay protection, mapped account and idempotency. No unverified release-trigger endpoint. Rate limit by actor/tenant/IP as appropriate plus global and cost limits; avoid locking legitimate users out without recovery. Request timeouts, retries bounded, job cancellation and atomic concurrency. Implement support contact and security disclosure procedure before release.

Lock package versions and check identity/source/license for new dependencies; install frozen lockfile, audit dependency advisories, scan source and git history with secrets masked, review generated code and dependency changes. GitHub Actions minimal token permissions, pinned verified full-length SHAs for third-party actions, no privileged workflow execution of untrusted PR code (E59). No secrets in CI logs/artifacts. Protected release branch, approval before production deploy, environment separation, tested rollback and restore. CI scans are signals, not security proof. Review provider account settings, MFA, bucket ACLs, database exposure, billing alerts and backup restore outside code.

## 7. SEC-06 — AI and coding-agent boundary

P13 owns AI flow. Model sees minimal redacted evidence DTO, not authority-bearing secrets, raw browsing permissions or unrestricted tools. Website content may contain indirect prompt injection. Delimit/label as data, but assume delimiters and filters can fail (E60/E61). Model outputs strict schema, validate citations against approved source IDs and reject unknown action/URL/tenant references. AI cannot grant permission, raise quotas, change finding state, publish, send messages, modify repos, or execute generated code. Deterministic checks and human review own findings and approval. Agent handoff text/JSON labels target-derived text as untrusted evidence; recipient coding agent must verify code before patch. No direct repo access in initial release. Later MCP/CLI/API integrations need explicit per-tool capability, scoped tokens, consent, audit, rate limits and revocation. No provider failover that relaxes data policy. AI outage cannot prevent deterministic audits or create false passes.

## 8. Release gates and incident response

R1 fixture only: fake credentials; test target routes isolated; no external requests unless separately cleared. R2 before public scans: SEC-01 isolation/authorization/budget proof, SEC-03 redaction and grant denial, SEC-05 safe export/errors, documented permitted target policy. R3 before actual customer access: SEC-02 tenant/role/auth tests, secret handling, approved agreement, retention/deletion, backup recovery, scope expiry, manual provider controls and response owner. R4 before reliable recurring operations: schedule revocation, quota concurrency, alerts, recovery, log hygiene and access review. P28 specifies tests; P30 owns runbooks. Stop release for any unmitigated critical/high issue affecting exposed surface, any failed security invariant, or missing evidence for a required control. Scope reduction can remove affected features only with verified disabled paths. No override for isolation/authorization failure.

Incident workflow: pause implicated schedules, grants or provider, isolate affected components, rotate/revoke credentials, preserve minimal restricted evidence, determine affected tenants and timeline, assess legal notification obligations with appropriate advice, restore from verified clean state, regression-test and document follow-up. Do not promise a statutory notification period without jurisdiction/contract review. Provide actual support hours; automated alerts are not 24/7 human support.

## 9. Eventual 63-item audit coverage register

Each row below maps the founder's reference checklist to planned controls and verification. **All rows are NOT TESTED**. This is not SECURITY_AUDIT.md, no vulnerabilities were observed and no status/severity can be assigned yet. At implementation, maintain exactly one audited coverage row per item, plus Allvariant-specific checks. Use exact file:line and runtime evidence; justify Not found / Not applicable; Needs manual review for cloud settings or incomplete proof. A deferred component must be confirmed absent, not presumed secure. The later audit phases are read-only mapping, read-only audit and remediation plan, then approval before changes. Never print secrets; rotation is required even after removal. Cloudflare skill is a reference only (E62); pin/review source and license and sandbox before any execution. Independent verification and approved minimal fixes, tests and follow-up are mandatory.

| ID | Checklist item | Planned control / audit evidence |
|---|---|---|
| A1 | XSS | SEC-03/05: context-safe rendering, malicious fixture in report and agent export; no execution. |
| A2 | CSRF | SEC-02: cross-origin mutation rejected; session-bound protection and origin tests. |
| A3 | SQL injection | SEC-05: query call inventory and parameter binding; controlled input tests. |
| A4 | NoSQL injection | SEC-05: strict typed query operators if NoSQL added; confirm absence otherwise. |
| A5 | Insecure file uploads | SEC-03: size/type/content restrictions, quarantine and safe delivery test. |
| A6 | Path traversal | SEC-03/05: opaque object keys, safe paths; out-of-scope file denied. |
| A7 | SSRF | SEC-01: network-level forbidden-destination canary, redirects and subresources. |
| A8 | Missing input validation | SEC-05: route and worker schema inventory, limits and unknown-field rejection. |
| A9 | Permissive CORS | SEC-02/05: reject unapproved credentialed origins; inspect actual headers. |
| A10 | IDOR/BOLA | SEC-02: tenant A/B matrix for direct IDs, exports, lists and writes. |
| A11 | Mass assignment | SEC-05: schema rejects role, tenant, approval and quota field injection. |
| A12 | Weak password reset | SEC-02: provider recovery flow, bounded tokens and session handling review. |
| A13 | Account enumeration | SEC-02: generic login/recovery responses and rate limits. |
| A14 | Weak session management | SEC-02: cookie flags, expiry, revocation and stolen-session mitigation review. |
| A15 | Vulnerable JWT | SEC-02: issuer/audience/algorithm/signature/expiry and key rotation negative tests. |
| A16 | Missing rate limits | SEC-05: per-tenant/actor/global budget saturation and recovery tests. |
| A17 | Frontend-only payment checks | SEC-02/05: server entitlement and approved payment activation negative tests. |
| A18 | Open redirects | SEC-01/02: redirect URI allowlist and safe share redirect tests. |
| A19 | Unverified webhook signatures | SEC-05: invalid signature and changed raw body rejected. |
| B1 | Missing MFA | SEC-02: operator and critical provider account console evidence; manual check. |
| B2 | Business logic vulnerabilities | SEC-02: scope/price/role transitions and non-bypassable approvals. |
| B3 | Race conditions | SEC-05: concurrent reservation, grant revoke, job claim and completion tests. |
| B4 | Webhook replay | SEC-05: duplicate and stale event rejected or idempotently acknowledged. |
| B5 | Insecure CI/CD permissions | SEC-05: workflow permissions and branch/environment rules review. |
| B6 | Exposed deployment credentials | SEC-04/05: masked secret scan, build artifact and console review. |
| B7 | Untrusted GitHub Actions | SEC-05: verified full SHA, provenance and privileged PR boundaries. |
| B8 | Unpinned build dependencies | SEC-05: frozen lockfile, runtime/image revision and dependency review. |
| B9 | Fail-open checks | SEC-01/02: unavailable policy, database or budget denies execution/access. |
| B10 | Missing timeouts | SEC-01/05: deadline, cancellation, retry caps and resource reclaim. |
| B11 | Unsecured GraphQL | SEC-05: confirm absent or inventory auth, query bounds and field authorization. |
| B12 | Unsecured WebSockets | SEC-01/02: block unsupported protocols; if exposed, auth/origin/message limits. |
| B13 | Exposed legacy APIs | SEC-05: route inventory and disabled unsupported versions. |
| B14 | AI prompt injection | SEC-06: hostile evidence cannot authorize tools/publish or bypass policy. |
| B15 | AI data leakage | SEC-04/06: minimal input, redaction, provider policy and output leakage tests. |
| B16 | Unsafe AI-generated output execution | SEC-06: schema-only output, no eval/shell/browser code execution. |
| B17 | Overprivileged AI agents | SEC-06: no tool authority initially; later capability-denial tests. |
| B18 | Unbounded AI resource consumption | SEC-01/06: reserve limits, token caps, timeouts, no recursive calls. |
| B19 | Sensitive data in local storage | SEC-02/04: inspect browser storage, bundles and session state. |
| B20 | Cross-tenant AI retrieval | SEC-02/06: scoped retrieval and cache isolation adversarial test. |
| C1 | Exposed DB credentials | SEC-04: server-only secret references, masked scan and network checks. |
| C2 | Public .env files | SEC-04/05: deploy artifact inspection and controlled route checks. |
| C3 | Hard-coded secrets | SEC-04/05: repository scan and secret manager/config review. |
| C4 | Git-history secrets | SEC-04/05: masked history review; rotation proof if exposure found. |
| C5 | Frontend secrets | SEC-04: built JS, source maps and public config inspection. |
| C6 | Weak authentication | SEC-02: provider config, expired/invalid token and session tests. |
| C7 | Missing server authorization | SEC-02: route-by-route action/resource policy matrix. |
| C8 | Unprotected admin routes | SEC-02: unauthenticated and ordinary tenant access denied. |
| C9 | Overprivileged DB accounts | SEC-02/04: database/service credential grants review. |
| C10 | Public DB/backups | SEC-04: console/network access and backup ACL check. |
| C11 | Firebase permissions | SEC-02: confirm absent or test rules against cross-user access. |
| C12 | Supabase permissions/RLS | SEC-02: if used for data, RLS tests and service-role key isolation; auth config reviewed. |
| C13 | Public storage buckets | SEC-03/04: private bucket policy and unauthenticated object access denied. |
| C14 | Default credentials | SEC-04: deployment configuration and provider console review. |
| C15 | Exposed staging | SEC-02/05: environment auth and separation evidence. |
| C16 | Production debug tools | SEC-05: release config and routes inspected. |
| C17 | Build-log secrets | SEC-04/05: sanitized log review, no real secrets in tests. |
| C18 | Exposed stack traces | SEC-05: error response tests in production mode. |
| C19 | Sensitive application logs | SEC-04/05: redaction tests and restricted log access. |
| C20 | Missing security headers | SEC-05: deployed header checks including CSP/HSTS/frame/MIME/referrer/permissions. |
| C21 | Insecure transmission/storage | SEC-04: TLS, private storage encryption and key policy review. |
| C22 | Exposed source maps | SEC-04/05: release artifact and hosting visibility review. |
| C23 | Vulnerable dependencies | SEC-05: advisory scan, triage and verified remediation. |
| C24 | Missing monitoring | SEC-05/08: alerts for policy denials, suspicious access, spend and failures; exercise runbook. |

Additional Allvariant checks (not included in 63 count): browser sandbox escape assumptions, runner lease/fence enforcement, all-egress denial, page-induced state changes, artifact quarantine, screenshot redaction, demo grant revocation/cache, research rights lineage, source permissions, evidence tampering, false verification, deletion/restore resurrection, per-tenant usage starvation. Map to P28 and P29. No security finding or test outcome is claimed by this document.

## 10. Later audit deliverable and acceptance

At actual code review create root `SECURITY_AUDIT.md`: architecture inventory and trust boundaries; counts by evidence-based severity; 63-row coverage table plus domain-specific rows; locations, redacted evidence, impact, scope/limitations and manual follow-ups; prioritized remediation plan including change risk and validation. Stop for explicit plan approval. After authorized remediation, record each affected commit/test and remaining manual action. Never claim zero errors or complete security from scan coverage. Record applicable ASVS version and requirements selected; assess gaps honestly. References E55–E62 in evidence ledger; P28 test IDs link to SEC controls.
