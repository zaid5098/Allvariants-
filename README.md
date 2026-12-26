# Allvariant

**Managed web reliability, quality and remediation intelligence** — fixture-local implementation through I11. Working name; trademark/domain/business status not verified. The browser is restricted to the built-in synthetic fixture.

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

## Local fixture verification

Use Node 24.22.3 and pnpm 11.25.0 in a private Git checkout. Run from the repository root. Installation and advisory checks require npm registry access.

```sh
pnpm install --frozen-lockfile --ignore-scripts
pnpm audit
pnpm verify
```

Verification runs a masked pattern scan of the working tree, staged files and reachable Git blobs, Biome lint and formatting checks, static package import checks, strict typechecking, build, Vitest and the compiled CLI. After building, repeat just the smoke check with `pnpm fixture`. It loads the tracked synthetic profile. Existing environment variables take precedence and conflicting settings fail validation. No secrets or custom target arguments are needed.

Each run creates SQLite in memory, applies migration 001, seeds a synthetic project, checks integrity and reads back the scoped property. Closing the database discards all rows. The fixture catalog grants no runs. Browser, AI, messaging and spend stay disabled. The manual GitHub Actions recipe requires separate authorization and a free runner allowance before use.

## I02 isolated fixture

Use Python 3.12+ on Linux for the guest policy tests. Run `pnpm verify:i02` on the [approved Debian host](scripts/preflight/README.md) for the regular suite followed by one fresh offline VM. For a repeat after building, use `pnpm audit:fixture`. The command accepts no target or action arguments. A conflicting environment setting fails closed. Ctrl+C cancels the run. Only a zero exit with `verified` counts as success.

The operator profile in `db/seeds/runner.env` permits one fixed GET after live security checks. The regular `pnpm verify` keeps the browser disabled. Each isolated run downloads checksum-pinned build inputs. The local SQLite usage ledger under `.allvariant-data/` accounts for host time including setup. Preserve it across runs to enforce the daily limit.

## I03 synthetic website checks

After `pnpm build`, import synthetic rows with `pnpm import:prospects < db/seeds/prospects.json`. Add `--withdraw manual-one` to rebuild the grouping without that source while retaining the audit rows. The import produces local JSON and does not authorize browsing.

On the approved Debian host, run `pnpm verify:i03` to assert the seeded browser outcomes. Use `pnpm audit:fixture --website-checks` to inspect the report. Candidates require a separate review.

## I04 local evidence

After building, run `pnpm audit:fixture --evidence` to capture an audit and `pnpm audit:fixture --repeat <audit-id>` to request its one fresh comparison run. Read the private result with `pnpm evidence read <audit-id>`. A human can review a reproduced navigation or image candidate with `pnpm evidence review <audit-id> <revision> <target> <last-review-sequence> confirm fixture-expectation-checked`. Use sequence 0 for the first decision. Dismissal uses `expected-behavior` or `insufficient-corroboration`. Revocation uses `evidence-corrected`.

`pnpm verify:i04` runs the local suite and two isolated captures, then checks that they reach review without confirming them. Local evidence lives in the ignored, owner-only state directory. Expired evidence cannot be read or reviewed.

## I05 local reports

After building, run `pnpm report draft <audit-id>` and review the projection and digest. Use `pnpm report approve <audit-id> <revision> <digest>` to freeze that revision. Include `--exports` on **both** commands if Markdown and JSON copies are approved. Save a local preview with `pnpm report render <report-id> html > preview.html`. Use `markdown` or `json` in place of `html` for an approved export. `pnpm report revoke <report-id>` blocks future rendering and exports. Saved copies cannot be recalled.

`pnpm verify:i05` runs the regular suite and one isolated capture, then tests approval, all three formats and revocation in a temporary private copy of the evidence database.

## Planned stack and structure
TypeScript/Node, React/Vite, Hono, SQLite, Playwright; hosted adapters subject to isolation, compatibility and cost tests. See P16–P21 in `docs/architecture/`. `context/` holds current decisions and evidence, `docs/` holds scoped specs, and `prompts/` holds the supplied I00 master prompt. The register lists missing reusable guidance and research. Future apps/packages/tests/infra only as needed. No customer records in source control.

## Delivery and safety
Public audits, hosted sharing, outreach, payment acceptance and recurring monitoring each have independent release gates in P27/P28/P31 and `docs/legal/LAUNCH_GATES_AND_RECORDS.md`. External invoices/signatures may use approved providers outside the application. [B05](docs/business/PRICING_AND_ECONOMICS.md), [K02](docs/commercial/PLAN_MATRIX.md) and [K03](docs/commercial/ENTITLEMENTS_AND_LIMITS.md) describe proposed pricing and limits. The structured draft catalog is missing from this checkout. Final legal texts, security audit, brand, copy and customer help are deferred to actual-product review at the appropriate stage. Essential security begins with the first code. No promises of coverage, uptime, compliance or model performance yet.

## Status
I00 is accepted. I01–I10 and the P33 local administration slice have passed fixture verification. I11 passed final fixture review. I12–I13 remain unstarted. See the [progress register](context/PROGRESS.md) for verification and release gates.

## I06 fixture operator workspace

Run `pnpm build`, then `pnpm run workspace` for the execution-disabled workspace or `pnpm run workspace:fixture` on the approved non-root fixture host. Open `http://127.0.0.1:8641/` on that host and use the private key file named in the launching terminal. The server issues a single eight-hour local session and removes its key file on graceful shutdown. Keep the listener on its trusted host loopback.

Import the bundled synthetic rows, request the separately authorized owned fixture, open completed evidence, and independently repeat before confirming a supported finding. Prepare a draft and approve its exact digest. Select export approval for the Markdown and JSON packet. Opens and exports recheck evidence and revocation. The hard limits remain in the I02 runner and shared usage ledger.

Run `pnpm verify` for offline checks or `pnpm verify:i06` on the approved fixture host for the same checks and a live initial capture plus independent repeat. The live verifier uses temporary evidence and operator state and charges both captures to the existing local usage ledger. After a non-graceful exit, a recorded job stays interlocked until the same trusted host reboots. Legacy jobs without a recorded boot require supervised recovery. Job and usage records should be preserved.

## P33 local founder read view

Run `pnpm build` and `pnpm run workspace:founder` under the trusted founder OS account. Open `http://127.0.0.2:8643/founder` on that host and use the private founder key file printed as a path in the launching terminal. The operator session does not authorize this view. Keep the private workspace and OS account under founder control.

The view reads the existing local fixture ledgers and writes only its own access journal. It shows synthetic intake, historical report counts, a filterable job queue, the shared UTC allowance, local status, and recent access. Missing ledgers show unavailable. Sign out to revoke the current session or stop the process to invalidate its key and session.

## I08 fixture outreach rehearsal

In the local operator workspace, import the synthetic sample rows and open **Outreach rehearsal**. Review a source and enter the ID of a current approved fixture report, or record abstention. A draft with confirmed evidence can be previewed and recorded as a manual rehearsal. Revoke the rehearsal or record a fixture opt-out to block future access. No message is sent.

`pnpm verify:i08` runs offline checks and the existing isolated QEMU fixture on the approved host, then exercises the rehearsal, preview, revocation, abstention and suppression through the loopback operator API.

## I11 fixture monitoring rehearsal

Run `pnpm verify:i11` with the pinned toolchain after a frozen install. It includes the standard offline checks, synthetic time and recovery tests, then a four-process SQLite race. To repeat just the process drill after a build, run `node scripts/verify-monitor.mjs`. The drills use temporary storage. No daemon, delivery provider or real schedule is installed.

- `apps/operator/schedule.ts` binds one fixture owner, revision, daily local minute, IANA zone and half-open term of up to 31 slots. Gaps skip and folds use the first instant. The dispatch window is 30 minutes clipped to term end.
- `apps/operator/monitor.ts` exposes explicit ticks, claims, heartbeats, completion, review and a local notification sink. Supply trusted fixture authority on each operation. A lease lasts ten seconds, with at most one safe retry after one to two seconds. Failed probes reopen the five-minute circuit. Only NAV-02 on the synthetic desktop profile contributes observations. Inspect coverage, attempt outcomes, incident history and failed deliveries separately. A missed slot never counts as a pass.
- `apps/operator/maintenance.ts` exposes an operator maintenance tick. It observes pilot expiry each invocation and runs the existing scoped purge when the daily watermark is due. The disposable restore drill checks four SQLite files and quarantines the copies. No restore path writes into the source ledgers.

For rollback stop tick and delivery callers, invoke `pause()`, verify zero active leases, and retain the stopped queue and usage ledger. Revert the application to the previous compatible build with scheduling disabled. Never restart from a stale snapshot, reset the meter or reissue unknown deliveries. Investigate failures and obtain fresh authorization before any new term. See [I11 evidence and gates](context/PROGRESS.md#i11-fixture-monitoring).
