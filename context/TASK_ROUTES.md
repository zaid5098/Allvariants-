# Scoped task reading routes — V16

Apply [AGENTS](../AGENTS.md) and the [current handoff](HANDOFF.md). Use only the active row and its sections in [P31](../docs/engineering/31_IMPLEMENTATION_PLAN.md#2-implementation-increments-and-exit-evidence) and [P32](../docs/engineering/32_CODEX_PROMPTS.md#milestone-prompts). P, B, K and L IDs resolve in the [register](../CONTEXT_INDEX.md). P27/P28 apply to executable work. L01–L04 refer to the current frameworks. Check the [archive gaps](../CONTEXT_INDEX.md#missing-from-the-supplied-checkout) when a requested artifact is unavailable. The P32 shared completion contract applies to all units.

| Unit | Primary reading | Evidence/output expected |
|---|---|---|
| I00 | [I00 master prompt](../prompts/I00_MASTER.md), P19/P21, README, env example | actual environment and toolchain inventory; approved private repo path and budget; no install without approval |
| I01 | P17/P18/P19, P28, K03; record missing catalog | minimal workspace, validated config, contracts, migrations and real tests |
| I02 | P07/P08/P16/P27/P28, P21 | isolated fixture runner, network policy, budgets and negative tests |
| I03 | P06–P08/P28 | synthetic prospect, deterministic checks and healthy/defective fixtures |
| I04 | P09/P10/P17/P27/P28 | evidence manifest, redaction, reproducibility and review |
| I05 | P11/P25/P26, agent handoff, P13/P15 | immutable reviewed fixture report and Markdown/JSON export; AI disabled |
| I06 | P22/P23/P25, P02/P03 | usable internal workflow with accessible states and operator approval |
| I07 | P16–P21/P27–P30, P11/P25 | approved provider parity, egress isolation, grant and revocation tests; private sharing |
| I08 | P06–P11, B06, L01–L04; recover opportunity validation when needed | permission/source/outreach review, genuine approved report or abstention; manual outreach only if authorized |
| I09 | P12/P17/P18/P27, K02–K06, L01/L02/L04 | explicit paid scope/authorization, safe customer access and manual invoice state |
| I10 | P09/P12/P26/P28, agent handoff | independent retest and closing report, expiration/offboarding |
| I11 | P12/P17/P29/P30, K04/K06 | durable scheduling/leases, quota reconciliation, incident and recovery drills |
| I12 | P24/P26/P27/P28, K02–K06 | tenant portal and tested plan limits; renewal/offboarding |
| I13 | P05/P15/P28/P29, B05/B07; recover validation plan when needed | measured economics, accuracy, maintenance and feedback; founder-led visual review |

## Founder administration (P33)

Use this route only for separately authorized platform administration work. Start with [P33](../docs/design/33_SUPER_ADMIN_PANEL.md), [P31's admin follow-on](../docs/engineering/31_IMPLEMENTATION_PLAN.md#founder-administration-follow-on) and the [P32 brief](../docs/engineering/32_CODEX_PROMPTS.md#founder-administration-follow-on). Read P23 for operator boundaries, P16–P18 for service/data boundaries and P27/P28 for access and negative tests. Add K02–K06/L01–L04 or P29/P30 only for the corresponding enabled domain. Link operator work and tenant views to their existing workflows.

## Cross-cutting routing
Security: P27/P28 plus relevant threat boundary and applicable checklist rows; codebase audit only after code exists, approvals before remediation of real environments. AI: P13/P15 and rights references; P14 runtime prompts held until an evaluated task needs them. Content: L03, P22–P26, actual implemented claim ledger; final style deferred. Pricing: use K02/K03 for proposed limits and K04–K06 for invoices and usage. Recover the catalog before any exact limit enforcement. Research and reusable universal routes depend on recovering the corresponding archive artifacts.

## Long-task record (create only when needed)
Use a small plan with objective, unit and requirement IDs, current state, scope/non-goals, dependencies, steps, risks, validation commands/expected outcomes, actual results, rollback/stop conditions and decision log links. Record completed steps and blockers as they happen. Keep it resumable without prior chat, but avoid duplicating entire specs. No automatic promotion between milestones. For each change identify exact files, evidence, requirement IDs, test results/skips, security review, remaining unknowns and next bounded action. No production access implied by a plan.
