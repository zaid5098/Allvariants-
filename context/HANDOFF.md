# Allvariant — Current handoff V16

**I00 ACCEPTED · I01 merged · I02 infrastructure preflight awaiting review**

Branch `i02/security-preflight` starts at merged main `8a8b90b`. Commit `ddfc1ee` preserves the earlier native and rootless Docker failures. Commit `4b8402d` adds only the [offline guest diagnostic](../scripts/preflight/README.md). See [D065](DECISIONS.md#d065--i02-infrastructure-preflight-pending-founder-review-2026-12-23) and [verification results](PROGRESS.md#i02-infrastructure-review).

Run `bash scripts/preflight/check.sh` on this Codex computer. The disposable software-emulated Linux guest demonstrated non-root renderer sandboxing, cgroup limits, allowed fixture access, independent denial of direct and redirected TCP attempts, and process-tree cancellation. The passing runtime uses Chromium Headless Shell and instruction-based guest time. The host clock bounds the whole VM. Rootless Docker remains unsuitable here. D064 still gates hosted CI.

**Stop for review.** Decide whether to approve this specific synthetic VM topology before starting I02. Product execution stays disabled. The fixture-only guest has a root supervisor with synthetic listeners and zero external interfaces. Production needs a separate control plane, an independently enforced egress layer and a new review on the intended runtime.

## Remaining I02 work after approval

- Reconfirm containment on the actual integrated runner and browser version. Keep Playwright sandboxing explicit. Enforce scope revisions, expiry, permitted actions, URL and redirect validation and unsupported protocol denial. Validate DNS changes, alternate paths, WebSockets, service workers and background traffic using only controlled fixtures.
- Prove host-clock timeout and cancellation, no lingering workers, atomic shared budgets, concurrent reservations and reconciliation. Capture redacted configuration digests and independent enforcement evidence. See P28 T-A02/T-S01/T-S02 and the P32 I02 stop rule.

## Start here

- The cloud Git checkout contains the 65 supplied Markdown documents in their specified locations, plus safe root configuration templates. P33 is registered as a supplemental founder administration proposal. D062 records its place in the roadmap.
- Restoration commit `bec6f6f` is in [PR #1](https://github.com/zaid5098/Allvariants-/pull/1). The GitHub tree matched every committed path, file mode and blob ID.
- The founder accepted I00. See [progress](PROGRESS.md#i00-preflight--accepted) for the evidence and [deferred blockers by milestone](PROGRESS.md#deferred-blockers-by-milestone). I02 implementation awaits review. I03–I13 remain unstarted.
- Load root AGENTS, this section, the applicable current decisions and one [task route](TASK_ROUTES.md). Open only the matching P31/P32 sections and linked domain contracts. Skip archived handoffs for current instructions.

## Product direction and constraints
Platform-independent managed web QA/reliability/remediation intelligence, acquisition first. Target first paid client, then 4–5 recurring clients and $2k–$5k gross MRR (targets, not results). Prioritize small agencies and launched SaaS/AI products; commerce also in scope. Synthetic fixture-to-reviewed-demo vertical slice first. Deterministic core, optional model-neutral AI disabled, local TypeScript/Node/Playwright/SQLite candidates; isolated runner and independent egress required. Conditional hosted adapters only after compatibility/safety/spend review. Verified issue exports for coding agents, independent retest. No autonomous fixes, public MCP/API, training, self-service checkout or automatic billing. Manual external commercial invoice and explicit activation; payment never grants testing authorization. Documented pricing proposals: standard $199 pilot, $499/$799/$999 monthly; first three eligible $99 pilot and $399/$599/$799 first three recurring periods; private $249 Starter. Actual scope and agreement govern delivery.

Security controls from first code, detailed code audit progressively; no live targets without relevant scope, isolation and approval. Neutral accessible UI now; dedicated founder-led branding/design after functional core, credible demo before outreach. Final legal texts, marketing and customer documentation based on verified product and appropriate review before relevant external activity. Future specialized models/DaaS/community depend on rights and measured value.

## Actual state and unresolved gates

The missing structured catalog blocks exact paid entitlements and publication; detailed prompts and archive references can be recovered as needed. Codex quota and future spend remain unconfirmed. P14 remains conditional.

## Session continuity
At each unit/substep end, update this current handoff with state, verified evidence, blockers, changed paths/decision IDs and the next bounded action. Update PROGRESS and relevant index/decisions/questions. Use SESSION_CHECKPOINT_TEMPLATE for detailed records when needed. Keep this file concise and archive prior handoffs when useful. Historical material: `context/archive/HANDOFF_V14.md` and `context/archive/HANDOFF_V15.md` (preserve prior versions); not active instructions.
