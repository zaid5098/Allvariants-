# Allvariant — Current handoff V16

**I00 ACCEPTED · I01 VERIFIED_AWAITING_REVIEW · Stop before I02**

Local branch `i01/scaffold` starts at merged main `dcce3da`. D063 records the runtime and storage decisions. See [I01 evidence](PROGRESS.md#i01-fixture-scaffold) for changed paths and checks. The root workspace, CLI, strict contracts, migration and disposable synthetic fixture passed local verification. The workflow is manual. GitHub denied access to Actions billing and settings, so the free allowance and hosted execution remain unverified. No persistent database, execution authority or paid catalog exists.

I01 review covers migration 001, fail-closed settings and the CI recipe. See D064. I02 requires separate authorization and an approved isolated topology.

## I02 readiness and evidence required

- Prove a supported, patched Chromium runs as non-root with its browser sandbox enabled inside a separate ephemeral OS or container boundary. Keep host mounts, Docker socket, privileged credentials and internal services outside the worker. Bound its resources and prove cancellation kills the process tree.
- Prove default-deny egress independently of Playwright. Permit only the owned fixture topology. Enforce approved origins, ports, DNS resolutions and actual connections at a firewall or proxy that the worker cannot bypass. Deny host services, metadata and unrelated networks. Cover redirects, subresources, WebSockets, background requests and service workers, or block unsupported paths.
- Record the runner and network configuration digest plus connection evidence for a successful owned fixture and controlled denied destination and redirect cases. Test denied actions, expired scope, atomic concurrent budget reservations, timeouts and reconciliation. Keep execution disabled until containment is demonstrated. Rootless Docker remains an unproven candidate.

## Start here

- The cloud Git checkout contains the 65 supplied Markdown documents in their specified locations, plus safe root configuration templates. P33 is registered as a supplemental founder administration proposal. D062 records its place in the roadmap.
- Restoration commit `bec6f6f` is in [PR #1](https://github.com/zaid5098/Allvariants-/pull/1). The GitHub tree matched every committed path, file mode and blob ID.
- The founder accepted I00. See [progress](PROGRESS.md#i00-preflight--accepted) for the evidence and [deferred blockers by milestone](PROGRESS.md#deferred-blockers-by-milestone). I02–I13 remain unstarted.
- Load root AGENTS, this section, the applicable current decisions and one [task route](TASK_ROUTES.md). Open only the matching P31/P32 sections and linked domain contracts. Skip archived handoffs for current instructions.

## Product direction and constraints
Platform-independent managed web QA/reliability/remediation intelligence, acquisition first. Target first paid client, then 4–5 recurring clients and $2k–$5k gross MRR (targets, not results). Prioritize small agencies and launched SaaS/AI products; commerce also in scope. Synthetic fixture-to-reviewed-demo vertical slice first. Deterministic core, optional model-neutral AI disabled, local TypeScript/Node/Playwright/SQLite candidates; isolated runner and independent egress required. Conditional hosted adapters only after compatibility/safety/spend review. Verified issue exports for coding agents, independent retest. No autonomous fixes, public MCP/API, training, self-service checkout or automatic billing. Manual external commercial invoice and explicit activation; payment never grants testing authorization. Documented pricing proposals: standard $199 pilot, $499/$799/$999 monthly; first three eligible $99 pilot and $399/$599/$799 first three recurring periods; private $249 Starter. Actual scope and agreement govern delivery.

Security controls from first code, detailed code audit progressively; no live targets without relevant scope, isolation and approval. Neutral accessible UI now; dedicated founder-led branding/design after functional core, credible demo before outreach. Final legal texts, marketing and customer documentation based on verified product and appropriate review before relevant external activity. Future specialized models/DaaS/community depend on rights and measured value.

## Actual state and unresolved gates

The user/network namespace probe failed on the read-only UID map. Rootless Docker responded over its local socket and is a candidate for I02 containment. Its image cache was empty. Browser launch and independently enforced fixture egress policy remain unverified. The missing structured catalog blocks exact paid entitlements and publication; detailed prompts and archive references can be recovered as needed. Codex quota and future spend remain unconfirmed. P14 remains conditional.

## Session continuity
At each unit/substep end, update this current handoff with state, verified evidence, blockers, changed paths/decision IDs and the next bounded action. Update PROGRESS and relevant index/decisions/questions. Use SESSION_CHECKPOINT_TEMPLATE for detailed records when needed. Keep this file concise and archive prior handoffs when useful. Historical material: `context/archive/HANDOFF_V14.md` and `context/archive/HANDOFF_V15.md` (preserve prior versions); not active instructions.
