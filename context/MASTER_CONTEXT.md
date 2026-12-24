# Allvariant — Master Project Context

**Version:** 1.16 | **Checkpoint:** 2026-12-23 | **Status:** Working project baseline (documentation only)

**Reading route:** Start with [HANDOFF](HANDOFF.md) and use the [active route](TASK_ROUTES.md). Consult applicable decisions or open questions as needed. The detailed business baseline is `../docs/business/BUSINESS_CONTEXT.md` (B01). The decision log owns rationale and status; this file summarizes the current direction.

## Current checkpoint — V16

The restored V16 checkout contains the P32 I00–I13 briefs, the detailed I00 master prompt, the session checkpoint template, product strategy and setup guide. See the context index for missing artifacts and D062 for P33 routing. Current priorities: manual commercial service, fixture-first implementation, security from first code, final design/legal/customer docs deferred to actual behavior and applicable release gates. Founder allows maintained universal files. See D055–D061 and current HANDOFF. I00 is accepted. I01 fixture scaffold passed local review under D063 and D064. D066 records approval of the D065 fixture topology. I02 passed final review in PR #3. I03 passed final review in PR #4 under D068 and D069. I04 passed final review in PR #5 under D070 and D071. I05 passed final review in PR #6 under D072 and D073. P14 remains conditional. Earlier next actions below are historical.

## 1. Identity and mission

Allvariant is the selected working name, replacing RevenueGuard. It is not a verified trademark, registered entity or confirmed domain. Keep branding configurable. The initial business is a managed digital reliability and automated quality assurance (QA) service for US businesses. We sell completed, verified work and ongoing operational assurance, rather than merely renting monitoring software.

The founder operates from India, has limited initial capital and wants to use existing Codex credits efficiently. The near-term objective is the first paying customer as quickly as practical, then 4–5 recurring clients generating approximately $2,000–$5,000 monthly gross recurring revenue with controlled founder time. Those are targets, not forecasts or actual income. The exact cash budget, weekly capacity and current credit availability are not established.

Allvariant is the immediate cash-flow track. It may itself evolve into the founder’s future venture-scale developer infrastructure or AI-native company, or the founder may pursue a separate startup. No self-service launch, proprietary model training or venture expansion is required for first revenue. Browser automation, execution infrastructure, observability, data engineering and commercial learning are transferable. Brand protection and reseller intelligence are deferred options, not current features.

## 2. Customer and problem hypothesis

Accepted scope (D019): a platform-independent web reliability engine, with distinct profiles and configured authorized journeys. Initial research cohorts: US web/software development agencies, SaaS/AI web products and established commerce businesses (Shopify is one platform, not a restriction). AI-assisted builders using Claude Code, Codex, Cursor and similar tools are an explicit cross-cutting cohort; prioritize launched businesses with budget and recurring needs. Prioritize agency candidates while testing direct buyers in parallel (D020, proposed). B02–B04 and E01–E22 document existing offers, positioning and qualification hypotheses; no segment has proven willingness to pay us. Do not assume any account lacks QA or has purchasing intent.

Problem: a website may return HTTP 200 while important customer interactions fail. Changes to themes, apps, navigation, assets and configurations may introduce regressions. Manual checks can consume developer time and miss failures. The proposed service performs scoped automated browser checks, verifies findings, documents evidence and routes actionable incidents to the authorized team. It does not guarantee revenue, diagnose every defect, or provide unrestricted production engineering.

Working differentiation: useful personalized evidence before purchase; managed setup and maintenance; reproducible findings rather than noisy alerts; agency-friendly handoff and optional white-label reports. This is a positioning hypothesis, not a proven USP or moat. Competitors may provide the same capabilities at lower cost. Buyer preference must be demonstrated by payments and renewals.

## 3. Product direction and priorities

| Priority | System | Desired outcome |
|---|---|---|
| 1 | Acquisition engine | Find suitable accounts; perform permitted low-impact public checks; verify genuine findings; generate private personalized demos that help secure a paid conversation |
| 2 | Operations console | Configure accounts, track authorized scope, manage execution and costs, review evidence, deliver reports, handle exceptions |
| 3 | Client delivery | Authorized recurring customer-journey monitoring, incident lifecycle, reports and secure client access |

The systems share a reusable core with separate modes and permissions. A prospect demo is not a monitored production account. Architect for repeatable delivery but avoid a public signup flow, elaborate billing or enterprise-scale services before they are necessary. Do not make a polished portal a prerequisite for the first paid audit if a secure report can fulfill the offer.

“Best of the best” means high-quality evidence, commercially relevant prospects, low false-positive rates, honest presentation, reliable execution and efficient personalization. It does not mean exhaustive crawling, speculative AI agents or cosmetic complexity. Detailed metrics and supported checks will be specified in P06–P11 and P28, based on research and controlled fixtures.

## 4. Acquisition and delivery model

Discovery uses permitted public sources and documented buying signals. Qualification distinguishes account fit from website findings and from actual buying intent. A prospect with no material verified issue must not receive fabricated findings. Generate a limited report or deprioritize the prospect. Outreach is manual and value-first at first; no automated bulk email system is approved. A prospect report must identify the actual observed behavior, affected URL, date, limitations and evidence, with a clear next step and no claimed affiliation.

Current pricing proposal D023/D025/D026: standard $199 seven-day pilot with actual-paid one-time conversion credit, $499 Essential, $799 Professional, $999 Agency monthly. Founding first three accounts: $99 pilot and $399/$599/$799 first three recurring periods, then disclosed standard. Private $249 Starter fallback. Standard managed setup included. B05, K02 and K03 define proposed scope, economics and backend entitlements. The structured draft catalog at `../docs/commercial/plan-catalog.draft.json` is missing. Recover it and reconcile exact values against B05/K02/K03 before using it in configuration. Not final prices, quotas, support commitments, refund terms or implemented features. Manual invoicing and approved authorization before activation.

The founder or designated operator verifies material findings, configures test scope, handles client communication and approves publishable evidence. Automated execution and reporting should reduce manual workload, not remove accountability. Client or agency developers and their chosen coding agents own fixes unless a separate explicit service agreement says otherwise. Basic verified Markdown/JSON issue packets are part of acquisition and managed delivery; independent authorized retesting checks the original assertion. GitHub writes, MCP/API/CLI, patch proposals and self-service are deferred, not promises.

## 5. Technical principles, not final architecture

- Local-first development and controlled fixtures are preferred to minimize incremental spend; use Codex only after the relevant context is defined and the founder authorizes implementation.
- Deterministic browser assertions, HTTP checks and structured evidence are primary. AI is optional for classification assistance, grounded explanations and drafting; no LLM may invent a failure or bypass review. P32 and detailed development prompts exist; runtime prompts remain deferred.
- P16–P21 now specify a provisional TypeScript/Node/Playwright/SQLite local-first architecture, React/Vite and Hono, Workers/D1/R2 hosted candidates, Supabase Auth candidate and Postgres fallback. Browser execution has a separate trust boundary; Browser Run remains conditional on actual network-isolation and compatibility tests. No provider commitment. Use commercial-compatible allowances; production must not silently exceed budgets.
- Modular execution, reporting and provider interfaces enable reuse and switching. Do not build a universal platform or both business lines at once. Maintain explicit test definitions, evidence provenance and a portable data model.
- Treat target URLs, web content, browser downloads and external data as untrusted. Protect against internal-network access, unsafe redirects, excessive requests and prompt injection. Separate public read-only checks from explicitly authorized state-changing and recurring workflows. No payment tests, contact submissions, bypassing protections or security testing in prospect mode.
- Production exposure requires suitable access control, customer isolation, secrets handling, redaction, retention, deletion, cost enforcement, and tested failure recovery. Local development is not a production security approval.

## 6. Commercial completeness

The master index includes engineering specs, product documentation, guides, FAQs, terms, privacy policy, trust materials, landing page copy, microcopy, email copy, pricing and feature restriction logic, billing, operational runbooks and actual-product review. Draft at the appropriate stage and verify against actual behavior before publishing. Use a canonical plan catalog for server-side entitlements, and evidence-linked marketing claims. Legal policies must reflect the real business, jurisdiction, data inventory, providers and contracts; seek qualified review as needed. Never claim certifications, client results or operating metrics not established.

## 7. Success and gates

Track first payment, pilot completion, conversion to recurring service, retained revenue, contribution after direct costs, founder hours, actual browser consumption, evidence precision and report usefulness. B01 defines measurement responsibilities. P28 will establish technical benchmark fixtures and thresholds. A free demo can be released only after safe check behavior, evidence verification and private sharing are confirmed; an authorized paid pilot requires a clear scope, authorization, payment arrangements, security and support boundaries; recurring delivery requires reliable scheduling, incident review and account controls. Do not require every future documentation file to be complete for a narrower safe milestone.

## 8. Actual state and next action

Eight universal files and the project documentation register exist. This baseline adds the four continuity records and B01. All are working drafts, not product implementation. B02–B04 and the dated evidence ledger now exist. No audited prospect, code implementation, deployed service, paying customer, or production test result exists in this checkpoint. B05 and K02–K03 now exist as pricing drafts. B06/B07 and P06/P07 now exist as drafts. P08–P11 acquisition specifications now exist as drafts. P01–P05 and P12 now exist as drafts, incorporating the three post-V05 addenda. P16–P21 architecture/contracts/infrastructure now drafted. Next P27/P28 security and fixture gates before external execution; P13/P15 optional AI specifications and design follow. P14 prompts remain deferred. No prompts until requested. See `HANDOFF.md` for the reading route and `OPEN_QUESTIONS.md` for stage-specific unknowns.

## 9. Future-proofing (D031–D033)

Build defensibility through managed execution, evidence, independent retest, convenience and appropriately authorized historical intelligence, not mere prompt wrapping. Benchmark against developer + coding agent + open-source tooling. Preserve versioned observations and rights metadata; no customer training by default. Model research, licensed datasets, evaluation environments, community and API/SDK launches are optional later experiments. Security of Allvariant is mandatory from first external use; a security audit service for others is deferred. Read the three addenda in the register.

## 10. Security and AI checkpoint (D039–D041)

P27/P28 specify mandatory security boundaries and test gates; public execution blocked until egress and authorization independently proven, private delivery redacted and scoped. All 63 founder checklist items preserved for future actual audit. P13/P15 optional model-neutral gateway and eval protocol, deterministic baseline with no provider keys, paid AI disabled until approved. Future rights-cleared datasets and trained models remain optional; no claims of benchmark results or trained models. Next P22–P26 design, P29–P31 operational and implementation readiness. P14/P32 prompts deferred.

## 11. Functional UX and design sequencing (D042)

P22–P26 are functional drafts: neutral replaceable tokens, internal operator workflows, scoped client portal, evidence-first demo and report contracts. Final visual identity, landing page, colours, typography, animations, final copy and aesthetic polish deferred to dedicated founder-led design discussion after core functional slice. Before external outreach, approved demo must still be accessible, credible, secure and truthful. P29–P31 drafted in V10; P14/P32 held until requested. No UI or renderer implemented.

## 12. Operational readiness and implementation sequence (D043–D045)

P29/P30 define redacted telemetry, explicit missed coverage, bounded recovery, release manifests, environment separation and tested backup/restore requirements. Internal thresholds are unmeasured and not SLAs. P31 I00–I13 orders work from local deterministic fixture to approved private demo, then authorized pilot and recurring service. No final visual design, paid AI, new provider spend or prompts. Next K04/K05/K06 and minimum applicable legal/commercial readiness, then repository preparation when authorized. Actual code and tests remain unstarted.

## Batch 11 current direction overlay
E71–E98 customer pain and competitor desk research completed; no validated paid demand. D046–D048 supersede conflicting research/billing next-step assumptions. Initial ICP experiment: small agencies with ongoing maintenance and mixed-stack portfolios, then launched SaaS/AI-assisted teams, then commerce. Existing managed competitors and coding-agent integrations prevent novelty claims. Manual invoices via eligible commercial payment provider; no automated checkout/subscriptions. Catalog 0.2-draft unchanged. Security baseline remains required before external operations; detailed audit later against actual code. See three new research files and latest handoff for concrete next action.

## Batch 12 commercial overlay (D049–D051)
K04 USAGE_METERING, K05 MANUAL_COMMERCIAL_OPERATIONS and K06 COMMERCIAL_EDGE_CASES now govern implementation. External commercial invoice, manual provider verification and separate explicit activation/renewal. No customer checkout, auto subscriptions, payment APIs/webhooks, auto refunds or overage charges. Preserve plan catalog and prices, scope authorization, quotas and cost controls. Proposed reminders and exception rules subject to contract. Next minimum legal/commercial readiness; no actual merchant eligibility, tax/legal compliance, code or payments verified.

## Batch 13 overlay
Use agency-level custom agreements and SaaS-level documentation, with actual implemented behavior as source of truth. L01–L04 and F13 cover legal inventory, jurisdiction review, content architecture and evidence gates. External actions require applicable legal/security approval; no final copy now. D052–D054 supersede any expectation to finalize legal texts before core implementation.
