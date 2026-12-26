# Allvariant — Current handoff V21

**I00 accepted · I01–I10 and P33 merged · I11 fixture review accepted**

Branch `i11/fixture-reliability` starts at merged main `7da6a13` (PR #12). [D085](DECISIONS.md#d085--i10-final-fixture-review) remains in force. See [D086](DECISIONS.md#d086--i11-bounded-fixture-rehearsal), [verification](PROGRESS.md#i11-fixture-monitoring), [local instructions](../README.md#i11-fixture-monitoring-rehearsal) and [blocker map](PROGRESS.md#deferred-blockers-by-milestone).

I11 adds an isolated SQLite queue, review and local delivery contracts, expiry and retention ticks and disposable restore verification. The recurring rehearsal uses supplied synthetic NAV-02 evidence only. It gives no pilot a cadence or requested-run entitlement. Keep the I10 QEMU and ledger gates intact. D087 records the final local review. I12 is ready for separate fixture-local authorization. See the blocker map for hosted requirements.

Final local verification passed with 115 TypeScript tests, 13 Python tests, four-process recovery and disposable restore drills. The separate I10 offline QEMU regression reproduced the 404 twice and verified the fixed build. No open guest reservation remained.

## Start here

- The cloud Git checkout contains the 65 supplied Markdown documents in their specified locations, plus safe root configuration templates. P33 is registered as a supplemental founder administration proposal. D062 records its place in the roadmap.
- Restoration commit `bec6f6f` is in [PR #1](https://github.com/zaid5098/Allvariants-/pull/1). The GitHub tree matched every committed path, file mode and blob ID.
- The founder accepted I00. See [progress](PROGRESS.md#i00-preflight--accepted) for the evidence and [deferred blockers by milestone](PROGRESS.md#deferred-blockers-by-milestone). I12–I13 remain unstarted.
- Load root AGENTS, this section, the applicable current decisions and one [task route](TASK_ROUTES.md). Open only the matching P31/P32 sections and linked domain contracts. Skip archived handoffs for current instructions.

## Product direction and constraints
Platform-independent managed web QA/reliability/remediation intelligence, acquisition first. Target first paid client, then 4–5 recurring clients and $2k–$5k gross MRR (targets, not results). Prioritize small agencies and launched SaaS/AI products; commerce also in scope. Synthetic fixture-to-reviewed-demo vertical slice first. Deterministic core, optional model-neutral AI disabled, local TypeScript/Node/Playwright/SQLite candidates; isolated runner and independent egress required. Conditional hosted adapters only after compatibility/safety/spend review. Verified issue exports for coding agents, independent retest. No autonomous fixes, public MCP/API, training, self-service checkout or automatic billing. Manual external commercial invoice and explicit activation; payment never grants testing authorization. Documented pricing proposals: standard $199 pilot, $499/$799/$999 monthly; first three eligible $99 pilot and $399/$599/$799 first three recurring periods; private $249 Starter. Actual scope and agreement govern delivery.

Security controls from first code, detailed code audit progressively; no live targets without relevant scope, isolation and approval. Neutral accessible UI now; dedicated founder-led branding/design after functional core, credible demo before outreach. Final legal texts, marketing and customer documentation based on verified product and appropriate review before relevant external activity. Future specialized models/DaaS/community depend on rights and measured value.

## Actual state and unresolved gates

The missing structured catalog blocks exact paid entitlements and publication; detailed prompts and archive references can be recovered as needed. Codex quota and future spend remain unconfirmed. P14 remains conditional.

## Session continuity
At each unit/substep end, update this current handoff with state, verified evidence, blockers, changed paths/decision IDs and the next bounded action. Update PROGRESS and relevant index/decisions/questions. Use SESSION_CHECKPOINT_TEMPLATE for detailed records when needed. Keep this file concise and archive prior handoffs when useful. Historical material: `context/archive/HANDOFF_V14.md` and `context/archive/HANDOFF_V15.md` (preserve prior versions); not active instructions.
