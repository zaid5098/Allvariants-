# Allvariant

**Managed web reliability, quality and remediation intelligence** — planning workspace, V16. Working name; trademark/domain/business status not verified. No executable product yet.

## What we are building
A reusable outside-in browser QA system: qualify prospects → permitted discovery → deterministic checks → reproduce and review evidence → private personalized demo → authorized pilot → monitoring, developer-ready issue packets and independent retest. Start as a managed service for small agencies and launched web products. No self-service billing or mandatory paid AI.

## Start here
- [Current handoff](context/HANDOFF.md) and [master context](context/MASTER_CONTEXT.md): current scope and state.
- [Repository instructions](AGENTS.md) and [task routes](context/TASK_ROUTES.md): for humans and coding agents.
- [Codex prompts](docs/engineering/32_CODEX_PROMPTS.md): first launcher, resume launcher and I00–I13 briefs; [detailed master prompts](prompts/MASTER_TASK_CONTRACT.md) in `prompts/`.
- [Product strategy master](docs/product/PRODUCT_STRATEGY_MASTER.md): current and future positioning and features.
- [Private repository setup](REPOSITORY_SETUP.md): extraction, Git and Codex startup.
- [Implementation roadmap](docs/engineering/31_IMPLEMENTATION_PLAN.md): I00–I13 and release gates.
- [Documentation register](CONTEXT_INDEX.md): authoritative document inventory.
- [Readiness review](context/CONSOLIDATION_REVIEW.md): resolved contradictions and outstanding gates.

## Local setup status
This ZIP contains Markdown specifications and a draft catalog, not a Git clone or application. Extract `allvariant/` into a new private local workspace. Keep the original V16 archive separately as a recovery snapshot. Review the files before adding to an existing repository; never overwrite uncommitted work. If no repository exists, `git init` is an optional local step after founder approval. Do not create a public repository or push this private business/learning knowledge base. `.gitignore` and `.env.example` are templates, not a working security boundary or a deployed configuration.

I00 preflight must establish OS, CPU/RAM, free disk, supported Node LTS, pnpm, Git, browser and isolation support, Codex availability, intended repository path and permitted spend. Candidate inspection commands (not run in this checkpoint): `git --version`, `node --version`, `pnpm --version`; record missing tooling without installing automatically. Exact versions and compatibility remain open. No install/build/start/test commands exist yet; do not run imaginary scripts. I01 introduces minimal workspace and pinned tooling. Update this section with commands that actually work, their prerequisites, expected output, fixture-only settings and failure recovery.

## Planned stack and structure
TypeScript/Node, React/Vite, Hono, SQLite, Playwright; hosted adapters subject to isolation, compatibility and cost tests. See P16–P21 in `docs/architecture/`. `universal/` reusable guidance; `context/` current decisions and evidence; `docs/` scoped specs; `research/` provenance. Future apps/packages/tests/infra only as needed. No customer records in source control.

## Delivery and safety
Public audits, hosted sharing, outreach, payment acceptance and recurring monitoring each have independent release gates in P27/P28/P31 and `docs/legal/LAUNCH_GATES_AND_RECORDS.md`. External invoices/signatures may use approved providers outside the application. Pricing in `docs/commercial/plan-catalog.draft.json` is a proposed internal catalog, not a live offer. Final legal texts, security audit, brand, copy and customer help are deferred to actual-product review at the appropriate stage. Essential security begins with the first code. No promises of coverage, uptime, compliance or model performance yet.

## Status
V16: repository preparation, P32 and detailed master tasks only. No application, Git initialization, dependencies, runtime prompts, executed Codex tasks, model training, tests of product functionality, client work or remote deployment. Next: explicitly authorize I00 preflight; review before I01. See `context/PROGRESS.md` for evidence.
