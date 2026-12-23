# Allvariant — Repository structure and engineering conventions (P19)

**Checkpoint 07 | 2026-12-22 | Draft repository plan.** Existing workspace contains documentation only. Do not generate empty packages; use authorized P32 task briefs for actual implementation. This specification defines ownership and the intended paths for future implementation. P16 architectural boundaries, P17/P18 contracts, universal engineering standards and P27/P28 govern release. P31 and root AGENTS.md now exist (V14); P32 drafted in V15; actual work requires approval. Actual application scaffold remains deferred.

## 1. Proposed repository layout

```text
allvariant/
  universal/                 # founder guidance, unchanged
  context/                   # master context, decisions, progress, handoff
  docs/                      # existing specifications and commercial docs
  research/                  # recover archived evidence and research when available
  prompts/                   # milestone master prompts
  CONTEXT_INDEX.md
  AGENTS.md                  # later: scoped coding instructions
  README.md                  # later: verified installation and run guide
  package.json               # private pnpm workspace root, no publishing
  pnpm-workspace.yaml
  pnpm-lock.yaml
  tsconfig.base.json
  .env.example               # names and safe defaults only
  .gitignore
  apps/
    web/                     # React/Vite: operator, prospect, client views
    api/                     # Hono composition root, routes, auth, services
    runner/                  # Node supervisor and Chromium launcher
    scheduler/               # later: cron/dispatch/outbox entrypoint
  packages/
    contracts/               # Zod schemas, shared types, enums and IDs
    domain/                  # pure business/engine logic by bounded module
    persistence/             # DB ports and SQLite / D1 implementations
    policy/                  # scope, URL policy, budgets, action permissions
    browser/                 # Playwright adapter, safe observation contract
    checks/                  # versioned deterministic check registry
    evidence/                # manifests, redaction and verification
    reports/                 # safe projection, HTML and agent exports
    integrations/            # identity, mail, storage, optional AI ports/adapters
    ui/                      # shared tokens/components as needed
    config/                  # typed env and versioned catalog reference
  db/
    migrations/              # ordered SQL, explicit provider variants if required
    seeds/                   # synthetic data only
  tests/
    fixtures/                # controlled websites, synthetic artifacts
    contracts/               # adapter parity, API schemas and invariants
    integration/             # DB, auth, grants, quota and runner lifecycle
    e2e/                     # fixture-based browser and product journeys
    security/                # isolated policy and tenant-access tests
  infra/                     # later: wrangler config, runner image, deploy scripts
  scripts/                   # local CLI, migrations, smoke/restore verification
  .github/workflows/         # later: CI, controlled deployments
```

This is an upper-bound logical map, not a requirement to create every package at once. Begin with contracts, domain, policy, browser, checks, evidence, reports, SQLite and a CLI inside apps/runner. Split a package only when its runtime boundary, independently tested contract or dependency graph justifies it. Prefer boring, straightforward composition and no speculative plugin ecosystem. Avoid generic abstractions unrelated to real workflows.

## 2. Dependency rules

`contracts` imports schema libraries only; `domain` imports contracts and defines ports; `policy`, `checks`, `evidence`, `reports` implement pure or explicit-I/O interfaces. Browser package depends on policy/check contracts; it must not import client UI, identity-admin SDKs, or persistence credentials. Persistence implements repository ports, does not call browser or UI. Integration adapters implement narrow interfaces. Apps are composition roots that bind implementations. Web imports safe DTOs and shared UI only, never server secrets or unrestricted storage access. No circular imports; boundary lint or dependency graph check. No Node filesystem/process APIs in Worker bundles; separate entrypoints and conditional exports for local/hosted adapters. Use async interfaces across storage/execution even if local SQLite is synchronous. Prefer direct functions over unnecessary inheritance.

## 3. Language and toolchain

Choose supported Node LTS, TypeScript strict (`noUncheckedIndexedAccess`, explicit handling of nullable data), pnpm workspace with exact package manager version and lockfile, formatting/linting (ESLint + Prettier or equivalent single agreed stack), Vitest for unit/integration, Playwright Test for fixture and web flows. Pin compatible versions after actual environment check; do not assume latest package or browser binary works. Install from official registry, inspect names/license/maintainer and lock integrity, dependency audit before release. Never run unreviewed install scripts from external repos with real credentials. Use `pnpm install --frozen-lockfile` in CI after lock exists. No package publishing or public GitHub push without user approval.

Expected script contracts (names provisional): `dev` local UI/API; `audit:fixture` isolated known fixture; `typecheck`, `lint`, `format:check`, `test`, `test:integration`, `test:e2e`, `test:security`, `build`, `db:migrate:local`, `db:seed:fixture`. Actual commands documented only once implemented. Local dev no paid service needed. Fixture test profiles clearly distinguish local allowlist from public target profile; no env flag that disables authorization in deployed builds. Dependency licenses recorded in a notice/registry where applicable.

## 4. Configuration and secrets

Validated config at startup; fail closed on missing required values. Example categories: APP_ENV, APP_ORIGIN, DB_MODE, ARTIFACT_MODE, RUNNER_MODE, POLICY_VERSION, EXECUTION_ENABLED, MAX_CONCURRENCY, GLOBAL_DAILY_BROWSER_SECONDS, GLOBAL_MONTHLY_COST_MICROUSD, IDENTITY_ISSUER, IDENTITY_AUDIENCE, EMAIL_MODE. Secret values injected by OS/provider secret manager, not frontend build args. `.env.example` contains placeholders only; actual `.env*` ignored except safe example. No production credentials in test/CI or target browser. `VITE_*` variables public by definition; only public origin/config there. Recover the missing catalog draft at `docs/commercial/plan-catalog.draft.json` and reconcile its contents before promoting an approved version into `packages/config/catalog/`; one versioned source, generated UI/entitlement values from it, schema validation plus drift tests. Never silently expose draft pricing or plan features as live.

Local evidence outside repo in restricted `.allvariant-data/` (ignored), with per-environment DB and object store paths; no raw traces, auth state, private prospect/contact data or sensitive screenshots in Git. Synthetic fixtures deliberately safe and reusable. Logs redacted and bounded. Environment isolation includes separate provider credentials, databases, storage, keys, email domains and test accounts. Staging not a copy of production personal data.

## 5. Documentation, change control and delivery

Each implementation change references AV-* requirement, relevant P/K document, tests and decision if behavior changes. Keep code comments about why, not restating syntax; record limitations and actual commands/results in progress. Use small reviewable commits; no broad refactors while fixing a scoped failure. Schema/API changes have migration, compatibility and rollback plan. AGENTS.md and context/TASK_ROUTES.md route Codex by task and prohibit invented functionality or unverified test claims. P32 contains milestone briefs. P14 runtime prompts remain conditional. Track supported capabilities in release/claim ledger before UI/marketing copy. Human review for security changes, external deployment, irreversible migrations and provider spend. CI blocks failing tests and secret leakage; deployment manual approval initially. Product documentation and FAQ written against real product usage later.

## 6. Definition of repository-ready

Clean clone on supported runtime can install pinned dependencies, run synthetic fixtures and generate an approved local report with AI disabled. One setup guide and reproducible tests, no hidden proprietary API key. Typecheck/lint/build pass, dependency graph enforces runtime boundaries, fixture secrets never reach output, provider integration tests explicitly skipped if not configured rather than falsely green. Actual scaffold is deferred; V14 root guidance and safe configuration templates exist, but this definition of ready is not yet met.
