# Allvariant

**Managed web reliability, quality and remediation intelligence** — planning workspace, V16. Working name; trademark/domain/business status not verified. No executable product yet.

## What we are building
A reusable outside-in browser QA system: qualify prospects → permitted discovery → deterministic checks → reproduce and review evidence → private personalized demo → authorized pilot → monitoring, developer-ready issue packets and independent retest. Start as a managed service for small agencies and launched web products. No self-service billing or mandatory paid AI.

## Start here
- [Current handoff](context/HANDOFF.md) and [master context](context/MASTER_CONTEXT.md): current scope and state.
- [Repository instructions](AGENTS.md) and [task routes](context/TASK_ROUTES.md): for humans and coding agents.
- [Codex prompts](docs/engineering/32_CODEX_PROMPTS.md): first launcher, resume launcher and I00–I13 briefs and the available [I00 master prompt](prompts/I00_MASTER.md).
- [Product strategy master](docs/product/PRODUCT_STRATEGY_MASTER.md): current and future positioning and features.
- [Private repository setup](REPOSITORY_SETUP.md): extraction, Git and Codex startup.
- [Implementation roadmap](docs/engineering/31_IMPLEMENTATION_PLAN.md): I00–I13 and release gates.
- [Documentation register](CONTEXT_INDEX.md): authoritative document inventory.
- [Readiness review](context/CONSOLIDATION_REVIEW.md): resolved contradictions and outstanding gates.

## Local and cloud setup

Open the repository root in the existing cloud checkout or an authorized private local checkout. Start with [AGENTS](AGENTS.md), the current [handoff](context/HANDOFF.md) and the [I00 route](context/TASK_ROUTES.md#scoped-task-reading-routes--v16). Confirm Git status and available tooling before choosing the future toolchain. Current cloud observations and checks are in [progress](context/PROGRESS.md).

The repository contains documentation and a fail-closed configuration template. Application install, build, startup and test commands will be defined with the executable workspace in I01. Keep actual environment files and private evidence outside version control.

## Planned stack and structure
TypeScript/Node, React/Vite, Hono, SQLite, Playwright; hosted adapters subject to isolation, compatibility and cost tests. See P16–P21 in `docs/architecture/`. `context/` holds current decisions and evidence, `docs/` holds scoped specs, and `prompts/` holds the supplied I00 master prompt. The register lists missing reusable guidance and research. Future apps/packages/tests/infra only as needed. No customer records in source control.

## Delivery and safety
Public audits, hosted sharing, outreach, payment acceptance and recurring monitoring each have independent release gates in P27/P28/P31 and `docs/legal/LAUNCH_GATES_AND_RECORDS.md`. External invoices/signatures may use approved providers outside the application. [B05](docs/business/PRICING_AND_ECONOMICS.md), [K02](docs/commercial/PLAN_MATRIX.md) and [K03](docs/commercial/ENTITLEMENTS_AND_LIMITS.md) describe proposed pricing and limits. The structured draft catalog is missing from this checkout. Final legal texts, security audit, brand, copy and customer help are deferred to actual-product review at the appropriate stage. Essential security begins with the first code. No promises of coverage, uptime, compliance or model performance yet.

## Status
V16 repository restoration is ready for review. I00–I13 remain unstarted. After review, the next separately authorized unit is I00. See `context/PROGRESS.md` for evidence.
