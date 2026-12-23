# Allvariant — Master Documentation Register & Reading Routes

**Version:** 1.16 | **Updated:** 2026-12-23 | **Status:** Planning baseline; not an implementation or release record

This register is the central inventory for the universal founder system and Allvariant. It consolidates the previously proposed file lists, including later requests for documentation, guides, legal policies, FAQ, copy, pricing restrictions and actual-product review. The current inventory takes precedence over historical checkpoint statements. Planned entries describe future outputs. Missing archive artifacts are identified below. File names can change through a recorded decision. Create one authoritative source per responsibility; merge documents where appropriate. Do not finish every document before sales can begin.

## Current checkpoint — V16 (authoritative)

Start with [AGENTS](AGENTS.md), the [current handoff](context/HANDOFF.md) and one [task route](context/TASK_ROUTES.md). The Git checkout contains 65 supplied Markdown documents and safe root templates. P32 retains all I00–I13 briefs. Only the I00 master prompt was supplied. P33 is a proposal routed by D062. Archive and checkpoint text preserves the original history.

### Missing from the supplied checkout

| Artifact | Effect / available route |
|---|---|
| `universal/` and U01–U08 listed below | Recover the original guidance when available. Use AGENTS and the applicable project standards for current repository work. |
| `prompts/MASTER_TASK_CONTRACT.md` and `prompts/I01_MASTER.md` through `prompts/I13_MASTER.md` | Use the shared completion contract and relevant brief in [P32](docs/engineering/32_CODEX_PROMPTS.md) and the [I00 master prompt](prompts/I00_MASTER.md). Check any missing unit-specific details at review before authorizing a later unit. |
| `research/EVIDENCE_LEDGER.md` and the six named research documents in the historical checkpoints and addenda below | Source IDs are preserved. Evidence and provenance cannot be confirmed from this checkout. |
| `docs/commercial/plan-catalog.draft.json` | B05/K02/K03 are available as draft commercial references. Recover and review the structured catalog before using exact catalog values for enforcement or commercial publication. |

P14 remains conditional. Customer, launch and actual-product artifacts listed as planned are stage-specific deliverables. Application manifests, tests and CI belong to later authorized implementation. I00 is accepted. I01 is the next unit eligible for separate authorization.

## 1. Current snapshot and priorities

Allvariant is a working name (availability unverified). The immediate business is a managed website reliability and automated QA service for US businesses, with a platform-independent core and three initial research cohorts: web/software agencies, SaaS/AI web products and commerce businesses. The founder wants the first paid customer as quickly as practical, followed by 4–5 recurring clients and a $2,000–$5,000 gross monthly revenue target. Existing Codex credits, minimal incremental spending and bounded founder workload are constraints. Brand protection remains a separate future option. Allvariant may itself evolve into the founder’s venture-scale developer infrastructure or AI-native startup, or remain cash flow for a separate venture. No speculative research or self-service launch is required for immediate revenue.

Acquisition comes first: prospect discovery and qualification → permitted website intelligence → evidence-backed audits → verified findings → personalized private demo → paid pilot. Architect for recurring monitoring and client delivery without making all of them prerequisites to the first outreach. P32 development briefs are prepared on founder request; runtime prompts remain deferred. Do not finalize pricing, vendors, technical thresholds or commercial claims from earlier illustrative examples.

Status vocabulary: `PLANNED`, `DRAFT — EXISTS`, `REVIEWED`, `APPROVED`, `IMPLEMENTED`, `VERIFIED`, `BLOCKED`, `NOT_APPLICABLE`, `SUPERSEDED`. A draft exists but is not necessarily founder-approved. An implementation is not necessarily verified. Current tables distinguish available drafts, missing archive artifacts and planned outputs.

## 2. Universal system — eight files missing from checkout

| ID | File (relative to `universal/`) | Responsibility | Status |
|---|---|---|---|
| U01 | FOUNDER_PROFILE.md | Founder goals, constraints and two-track context | MISSING FROM CHECKOUT |
| U02 | MENTOR_INSTRUCTIONS.md | AI guidance, critical thinking and proactive teaching | MISSING FROM CHECKOUT |
| U03 | ENTREPRENEURSHIP_FRAMEWORK.md | Commercial decisions, strategy and economics | MISSING FROM CHECKOUT |
| U04 | ENGINEERING_STANDARDS.md | Engineering quality, security and testing | MISSING FROM CHECKOUT |
| U05 | PRODUCT_BUILDING_FRAMEWORK.md | Product lifecycle and commercial readiness | MISSING FROM CHECKOUT |
| U06 | RESEARCH_FRAMEWORK.md | Research, evidence, verification and source discipline | MISSING FROM CHECKOUT |
| U07 | CONTEXT_PROTOCOL.md | Context routing, decision ownership and handoffs | MISSING FROM CHECKOUT |
| U08 | LEARNING_ROADMAP.md | Technical and entrepreneurship learning | MISSING FROM CHECKOUT |

## 3. Project context and control files

| ID | Path | Responsibility | When / status |
|---|---|---|---|
| C00 | CONTEXT_INDEX.md | This register, routes and status | DRAFT — EXISTS |
| C01 | context/MASTER_CONTEXT.md | Canonical current project goals, decisions and scope | DRAFT — EXISTS |
| C02 | context/DECISIONS.md | Decision IDs, alternatives, evidence and changes | DRAFT — EXISTS |
| C03 | context/PROGRESS.md | Milestones, actual build/tests and blockers | DRAFT — EXISTS |
| C04 | context/OPEN_QUESTIONS.md | Questions, impact, priority and evidence needed | DRAFT — EXISTS |
| C05 | context/HANDOFF.md | Last checkpoint and next action | DRAFT — EXISTS |
| C06 | AGENTS.md | Scoped implementation instructions and read routes | DRAFT — EXISTS (V14) |
| C07 | README.md | Actual setup, run and developer quickstart | DRAFT — EXISTS (V14; no runtime yet) |
| C08 | .env.example | Safe configuration keys, no secrets | DRAFT — EXISTS (V14; no runtime yet) |
| C09 | .gitignore | Local environment, private state and generated output patterns | DRAFT — EXISTS |
| C10 | context/TASK_ROUTES.md | Active-unit reading routes | DRAFT — EXISTS |
| C11 | context/CONSOLIDATION_REVIEW.md | Historical consistency review | DRAFT — EXISTS |
| C12 | context/SESSION_CHECKPOINT_TEMPLATE.md | Resumable work and verification record | DRAFT — EXISTS |

Other available guides: `REPOSITORY_SETUP.md`, `docs/product/PRODUCT_STRATEGY_MASTER.md`, `prompts/I00_MASTER.md` and historical `context/archive/HANDOFF_V14.md` / `context/archive/HANDOFF_V15.md`.

## 4. Business and entrepreneurship — pre-build, evidence-driven

Prefix: `docs/business/`. B01–B07 are DRAFT — EXISTS. This is project-specific; do not duplicate the universal curriculum.

| ID | File | Responsibility / dependency |
|---|---|---|
| B01 | BUSINESS_CONTEXT.md | Objectives, operating model, constraints, service scope; DRAFT — EXISTS |
| B02 | MARKET_RESEARCH.md | Direct/adjacent competitors, alternatives, reported adoption, pricing evidence, gaps |
| B03 | BUSINESS_STRATEGY.md | Positioning, USP hypothesis, why us, wedge, defensibility and risks |
| B04 | CUSTOMER_INTELLIGENCE.md | ICP, buyer roles, buying triggers, qualification and exclusions |
| B05 | PRICING_AND_ECONOMICS.md | Pricing hypotheses, workload, contribution, costs, payment and offer economics; DRAFT — EXISTS |
| B06 | SALES_AND_DISTRIBUTION.md | Acquisition channel, outreach, objections, paid pilot, onboarding and retention; DRAFT — EXISTS |
| B07 | FOUNDER_LEARNING.md | Project-specific exercises and learning log; DRAFT — EXISTS |

Supporting evidence: `research/EVIDENCE_LEDGER.md` (or structured ledger), dated competitor/vendor research, prospect source references and controlled benchmark artifacts. The archived ledger cited by E-series IDs is missing. Prospect records and controlled benchmark artifacts are planned.

## 5. Product and engineering — P01–P33

P01–P13 and P15–P33 are present (32 drafts); P14 remains PLANNED — CONDITIONAL. Detailed domain specs own feature behavior; P32 task briefs implement P31 only after explicit authorization.

| ID | Path | Responsibility |
|---|---|---|
| P01 | docs/product/01_PRODUCT_VISION.md | Outcomes, scope, customer-facing promise and principles; DRAFT — EXISTS |
| P02 | docs/product/02_PRODUCT_REQUIREMENTS.md | Requirement IDs, roles, priorities, constraints and acceptance; DRAFT — EXISTS |
| P03 | docs/product/03_FEATURE_SPECIFICATIONS.md | Cross-cutting behavior, edge cases and feature registry; DRAFT — EXISTS |
| P04 | docs/product/04_USER_JOURNEYS.md | Founder, prospect, client and agency workflows; DRAFT — EXISTS |
| P05 | docs/product/05_SCOPE_AND_ROADMAP.md | Acquisition MVP, pilot, recurring service, deferred features; DRAFT — EXISTS |
| P06 | docs/engines/06_PROSPECT_ENGINE.md | Permitted discovery sources, ICP filtering, enrichment, deduplication; DRAFT — EXISTS |
| P07 | docs/engines/07_WEBSITE_INTELLIGENCE.md | Website fingerprinting, safe page discovery, platform confidence; DRAFT — EXISTS |
| P08 | docs/engines/08_AUDIT_ENGINE.md | Check catalog, bounded browser execution, expected results, test modes; DRAFT — EXISTS |
| P09 | docs/engines/09_EVIDENCE_AND_VERIFICATION.md | Reproduction, artifacts, review, false positives, failure classification; DRAFT — EXISTS |
| P10 | docs/engines/10_SCORING_AND_IMPACT.md | Fit and severity rubric, confidence, no unsupported financial claims; DRAFT — EXISTS |
| P11 | docs/engines/11_DEMO_ENGINE.md | Reusable report/demo generation, private sharing, evidence and personalization; DRAFT — EXISTS |
| P12 | docs/engines/12_MONITORING_ENGINE.md | Authorized recurring checks, schedules, retry, incident lifecycle; DRAFT — EXISTS |
| P13 | docs/ai/13_AI_ARCHITECTURE.md | Optional AI provider interface, budgets, grounding and fallback; DRAFT — EXISTS |
| P14 | docs/ai/14_RUNTIME_PROMPTS.md | Runtime prompt catalog, schemas and version policy; PLANNED — CONDITIONAL |
| P15 | docs/ai/15_AI_EVALUATIONS.md | Fixtures, quality metrics, injection defense, abstention and regression; DRAFT — EXISTS |
| P16 | docs/architecture/16_SYSTEM_ARCHITECTURE.md | Component boundaries, execution and data flow, architectural trade-offs; DRAFT — EXISTS |
| P17 | docs/architecture/17_DATABASE_SCHEMA.md | Entities, isolation, constraints, indexes and migrations; DRAFT — EXISTS |
| P18 | docs/architecture/18_API_SPECIFICATION.md | Endpoints, auth, errors, payloads and contracts; DRAFT — EXISTS |
| P19 | docs/architecture/19_REPOSITORY_STRUCTURE.md | Packages, modules, paths, conventions and dependency rules; DRAFT — EXISTS |
| P20 | docs/architecture/20_INTEGRATIONS.md | Providers, current commercial/free-tier terms, adapters and fallback; DRAFT — EXISTS |
| P21 | docs/architecture/21_INFRASTRUCTURE.md | Hosting, browser compute, jobs, storage, budgets and deployment topology; DRAFT — EXISTS |
| P22 | docs/design/22_DESIGN_SYSTEM.md | Replaceable neutral UI foundations, components and accessibility; final aesthetics deferred; DRAFT — EXISTS (functional only) |
| P23 | docs/design/23_INTERNAL_DASHBOARD.md | Prospect operations, audit studio, review and cost controls; DRAFT — EXISTS (functional only) |
| P24 | docs/design/24_CLIENT_PORTAL.md | Authorized tenant workspace, incidents, reports, agency access; DRAFT — EXISTS (functional only) |
| P25 | docs/design/25_DEMO_EXPERIENCE.md | Prospect-facing UI, findings, evidence, CTA and failure states; DRAFT — EXISTS (functional only) |
| P26 | docs/design/26_REPORT_SPECIFICATIONS.md | HTML/PDF/email report contracts, white label, safe export; DRAFT — EXISTS (functional only) |
| P27 | docs/engineering/27_SECURITY_AND_PRIVACY.md | Threat model, isolation, safe execution, retention, authentication; DRAFT — EXISTS |
| P28 | docs/engineering/28_TESTING_AND_EVALUATION.md | Test fixtures, known defects, acceptance mapping and regression; DRAFT — EXISTS |
| P29 | docs/engineering/29_RELIABILITY_AND_OBSERVABILITY.md | Logs, traces, job failures, quotas, health, recovery; DRAFT — EXISTS |
| P30 | docs/engineering/30_DEPLOYMENT_AND_OPERATIONS.md | CI/CD, environments, maintenance, backups, runbooks; DRAFT — EXISTS |
| P31 | docs/engineering/31_IMPLEMENTATION_PLAN.md | Dependency-ordered milestones and definitions of done; DRAFT — EXISTS |
| P32 | docs/engineering/32_CODEX_PROMPTS.md | Task index and milestone implementation briefs; DRAFT — EXISTS (V15) |
| P33 | docs/design/33_SUPER_ADMIN_PANEL.md | Proposed founder administration supplement; P31/D062 gates apply |

Additional executable artifacts are generated **with implementation**: typed schemas, migrations, API contracts, sample fixtures, CI workflows, provider configuration, package manifests, runtime prompt files and evaluations. Documentation does not replace these machine-enforced assets. If AI is not necessary, P13–P15 may be reduced or marked not applicable for the first release.

## 6. Commercial packaging, pricing and restriction logic

Prefix: `docs/commercial/`. K02–K06 are available drafts; K01 is consolidated in B05. The structured draft catalog is missing from this checkout. Define scope before the paid pilot; implement limits as needed before exposure to real accounts. A manual billing workflow may be enough initially. B05 owns strategic pricing rationale; the plan catalog owns exact live values. Avoid two independent sources of price or quota truth.

| ID | File | Responsibility / stage |
|---|---|---|
| K01 | PRICING_STRATEGY.md | Consolidated into B05; no separate file required |
| K02 | PLAN_MATRIX.md | Human-readable draft comparison; DRAFT — EXISTS |
| K03 | ENTITLEMENTS_AND_LIMITS.md | Feature keys, server-side quotas, role separation, limit and override behavior; DRAFT — EXISTS |
| K04 | USAGE_METERING.md | Atomic accounting, retry rules, storage and browser usage, reset windows |
| K05 | MANUAL_COMMERCIAL_OPERATIONS.md | Manual invoice records, account transitions and renewals |
| K06 | COMMERCIAL_EDGE_CASES.md | Manual exceptions, late payment, disputes, cancellation and limits |

With implementation: create a versioned machine-readable plan catalog at a path chosen in P19; enforce features and quotas in backend APIs and job runners; test boundary conditions. Derive pricing-page numbers from the same data where practical. Payment processor, tax, jurisdiction and exact price remain unverified decisions. No billing integration needed purely for a free local demo.

## 7. Brand, messaging and interface copy

Prefix: `docs/content/`. PLANNED. Draft demo messaging early; verify public copy against the implemented product before publication. Allvariant's brand name is configurable; no major branding spend assumed.

| ID | File | Responsibility |
|---|---|---|
| W01 | BRAND_VOICE.md | Tone, terminology, prohibited hype, vocabulary |
| W02 | MESSAGING_FRAMEWORK.md | Audience, proof, benefits and value proposition; refers to B03 |
| W03 | LANDING_PAGE_COPY.md | Headlines, sections, CTA, proof, pricing and trust copy |
| W04 | FEATURE_PAGE_COPY.md | Actual capabilities and limitations |
| W05 | PRICING_PAGE_COPY.md | Plan descriptions, comparisons, billing FAQ; refers to K02 |
| W06 | PRODUCT_MICROCOPY.md | Buttons, labels, tooltips, status language |
| W07 | EMPTY_AND_ERROR_STATES.md | Loading, empty, failure, retry, permission and quota messages |
| W08 | EMAIL_COPY.md | Transactional, onboarding, alert, report and renewal messages |
| W09 | DEMO_COPY.md | Personalized findings narrative, evidence, private sharing and CTA |
| W10 | SALES_COLLATERAL.md | Proposals, one-pagers, sales templates and approved evidence |
| W11 | CLAIMS_AND_EVIDENCE.md | Claim IDs linked to tests/evidence, review date, owner, limitations |
| W12 | SEO_AND_METADATA.md | Search metadata, sitemap, indexing and private-demo noindex/access rules |

Microcopy belongs with state/feature specifications and actual UI implementation; avoid maintaining duplicate uncontrolled strings. No invented testimonials, logo use, savings, uptime guarantees or certifications. Verify copy across page, email, report, plan and actual application.

## 8. Customer-facing documentation, guides and support

Prefix: `docs/customer/`. PLANNED. Create after actual workflows are available, with minimum onboarding/support guidance before paid use. Verify by real usage in an authorized environment, and record version and reviewer.

| ID | File | Responsibility |
|---|---|---|
| H01 | PRODUCT_DOCUMENTATION.md | Docs navigation, audience and ownership |
| H02 | GETTING_STARTED.md | Onboarding, prerequisites, first successful task |
| H03 | USER_GUIDES.md | Feature-by-feature usage, evidence and limits |
| H04 | ADMIN_GUIDE.md | Internal workflows and administration (private) |
| H05 | TROUBLESHOOTING.md | Common errors, known limitations and resolution |
| H06 | FAQ.md | Technical, commercial and product questions |
| H07 | CHANGELOG.md | Actual released changes and migrations |
| H08 | GLOSSARY.md | Shared terminology for customers and developers |
| H09 | API_DOCUMENTATION.md | Public reference and examples if API exposed |
| H10 | SUPPORT_AND_CUSTOMER_SUCCESS.md | Support windows, escalation, onboarding, success and offboarding |

## 9. Legal, privacy, trust and commercial agreements

The current framework uses L01–L04 as follows:

| ID | Path |
|---|---|
| L01 | docs/legal/LEGAL_READINESS_FRAMEWORK.md |
| L02 | docs/legal/JURISDICTION_REVIEW.md |
| L03 | docs/documentation/DOCUMENTATION_AND_DISCOVERABILITY_PLAN.md |
| L04 | docs/legal/LAUNCH_GATES_AND_RECORDS.md |

The planned outputs below use the earlier register numbering. For the four colliding legacy IDs, the current routes use the framework above. Refer to the legacy outputs by filename.

Prefix: `docs/legal/`. PLANNED; applicability and jurisdiction not yet settled. Drafts must match actual data practices, service scope and terms, with professional review where appropriate before reliance. A signed pilot scope and authorization may precede a general public Terms of Service. Do not imply certifications or legal compliance not established.

| ID | File | Responsibility |
|---|---|---|
| Legacy L01 | DATA_INVENTORY_AND_FLOWS.md | Data categories, purposes, storage, processors, retention, deletion |
| Legacy L02 | PRIVACY_POLICY.md | Actual privacy notice, contact, rights and data handling |
| Legacy L03 | TERMS_OF_SERVICE.md | Terms and conditions, scope, obligations and limitations |
| Legacy L04 | ACCEPTABLE_USE_POLICY.md | Authorized target scope and prohibited behavior |
| L05 | REFUND_POLICY.md | Pilot fees, cancellation, refund and billing practices |
| L06 | COOKIE_POLICY.md | Cookies/trackers and consent requirements, if applicable |
| L07 | DATA_PROCESSING_AGREEMENT.md | Processor obligations and customer arrangements, if needed |
| L08 | SECURITY_POLICY.md | Verified controls, vulnerability reporting and contact |
| L09 | SERVICE_LEVEL_AGREEMENT.md | Measurable agreed commitments only; otherwise support policy |
| L10 | SUBPROCESSORS.md | Actual third-party data processors and relevant handling |
| L11 | TRUST_CENTER.md | Verified public trust and security information |
| L12 | PILOT_SCOPE_AND_AUTHORIZATION.md | Authorized sites, actions, frequency, duration, exclusions and contacts |
| L13 | COMMERCIAL_AGREEMENTS.md | Statement of work, invoicing, service terms and approvals |
| L14 | OUTREACH_COMPLIANCE.md | Jurisdiction-specific outreach and provider constraints, opt-out controls |

## 10. Product review, release and operational readiness

Prefix: `docs/review/`. PLANNED. These are records of actual work, not hypothetical passed checklists. Merge into existing runbooks or test records where appropriate.

| ID | File | Responsibility |
|---|---|---|
| Q01 | PRODUCT_REVIEW_PROTOCOL.md | Actual product use, critical workflow testing, evidence and build identity |
| Q02 | REQUIREMENTS_TRACEABILITY.md | Requirement → implementation → test → observed behavior → docs/claim |
| Q03 | RELEASE_READINESS.md | Stage-specific security, legal, support, billing, docs and operation gates |
| Q04 | PRODUCT_REVIEW_FINDINGS.md | Dated issues, severity, reproduction, decisions and retest status |
| Q05 | ANALYTICS_AND_FEEDBACK.md | Privacy-aware events, conversion, usage, pilot success and feedback |
| Q06 | SERVICE_OPERATIONS.md | Actual labor/cost tracking, incident runbook, escalation and client reviews |

## 11. Execution order (not a file-count target)

| Gate | Priority documents | Exit criterion |
|---|---|---|
| G0 Universal context | U01–U08, C00, C05 | Portable draft context and archive gaps recorded |
| G1 Business and research | C01–C04, B01–B06, evidence ledger | Credible scoped offer, buyer, constraints and source-backed alternative comparison |
| G2 Acquisition core | P01–P11, P25–P27, relevant architecture and tests | Defined safe prospect engine, real evidence methodology and premium demo specification |
| G3 Build preparation | P16–P23, P28–P32, C06–C08, needed P13–P15 | Coherent interfaces, testable slices, cost/security controls and implementation instructions |
| G4 Working demo | Code, fixtures, actual test records, W09/W11, L14 | Real reproducible findings or labeled fixtures, private share and outreach-ready evidence |
| G5 Paid pilot | K02–K05 as applicable, L01/L02/L12/L13, H02/H10, Q01–Q03 | Signed/approved scope, authorization, safe data handling, payment and successful delivery |
| G6 Recurring delivery | P12/P24/P29/P30, service operations, applicable policy and customer docs | Reliable scheduled tests, verified incident flow, limits, renewal/offboarding and measured labor |
| G7 Public release/expansion, if needed | Remaining content, docs, billing, trust and review records | Actual product and claims aligned, appropriate legal review and operational capability |

G1 and G2 should proceed quickly with focused evidence, not weeks of theoretical validation. Prepare prerequisites in parallel where safe. Start outreach once G4 is met; do not require public self-serve SaaS launch or all customer/legal files to be finished for a non-public fixture demo. Paid delivery requires applicable gates, not cosmetic completeness. Specific legal obligations and policies may apply earlier depending on data collected or outreach methods.

## 12. Reading routes and maintenance

- Founder mentoring: U01, U02, U03, U08 and C05. Research: U06 plus the decision's relevant project files.
- Product/build decisions: U04, U05 and only the relevant P-series documents. Codex reads scoped AGENTS and specific contracts after those files exist.
- Acquisition: B03/B04/B06, P06–P11, P25–P27, W09/W11 and L14; do not assume uncreated files are available.
- Pricing: B05/K-series, infrastructure costs and actual account restrictions. Content: W-series plus verified behavior and claims ledger.
- Legal: L-series, actual data flows and applicable professional review. Release: Q-series, test records and support operations.
- New chat: start with AGENTS and the current handoff. Look up the active route and any missing artifact here. Load only relevant sections and resume the authorized unit.

After any meaningful batch, update this register and the handoff, record changed decisions and verify file existence. Do not put secret keys, client evidence or personal prospect information in a general context bundle. Keep a private canonical workspace; downloaded archives are snapshots. This register is intentionally comprehensive, but the number of files is not a success metric. Consolidate by ownership and create only what is needed at each stage.

## Historical checkpoint notes

Checkpoint 04: B06/B07 and P06/P07 created; E30–E35 added. D025/D026 pricing overlays recorded; catalog 0.2-draft. Next P08 audit, P09 evidence, P10 scoring/impact and P11 demo. Universal files unchanged.

Checkpoint 05: P08–P11 drafted (audit, verification, scoring and demo); E36–E39 added; D028–D030 record provisional policy. Next P01–P05 product specifications and P12 monitoring engine, followed by architecture/security/UX. Universal files unchanged. No implementation or runtime prompts.

Checkpoint 06: P01–P05 and P12 drafted; post-V05 addenda integrated. D031–D034 record scope, substitution risk, optional model research and essential security. AV-* requirements are the future traceability anchors. Next P16–P21 architecture/contracts, then P27/P28 safety/testing and P13–P15 AI architecture/evaluation (runtime prompts held), then relevant design and release preparation. Universal and pricing files unchanged.

Historical addenda inventory (only the agent handoff is present in this checkout):

| Path | Responsibility |
|---|---|
| `docs/engines/AGENT_HANDOFF_AND_REMEDIATION.md` | Portable issue export, authorized retest, future agent integrations |
| `research/AI_CAPABILITIES_AND_SECURITY_REFERENCES.md` | Founder-supplied prompts, open-source/security references, substitution risk; input for P27 |
| `research/SPECIALIZED_MODELS_AND_RESEARCH_STRATEGY.md` | Optional model training, benchmarks, data rights, research releases |

Checkpoint 07: P16–P21 architecture drafts exist; E40–E54 provider research, D035–D038 provisional decisions. Next P27/P28 security and testing (including supplied security references and runtime compatibility), then P13/P15 AI architecture/evaluations and P22–P26 design. P14/P32 prompts deferred until requested. Universal and pricing files unchanged.

Checkpoint 08: P13/P15/P27/P28 drafted. E55–E65 safety and evaluation references; D039–D041 proposed controls and gates. Next P22–P26 design, then P29–P31 reliability/deployment/implementation plan. P14/P32 prompts remain deferred until explicitly requested. All 63 founder checklist entries mapped, none audited. No code or model evaluation performed. Universal and pricing files unchanged.

Checkpoint 09: P22–P26 functional UX drafts exist; D042 defers visual identity, landing page, motion, final copy and aesthetic polish to founder-reviewed phase after core functional slice. Customer-facing minimum usability, truthful evidence and access gates remain mandatory before outreach. Next P29–P31 operations and implementation planning, applicable commercial/legal gates; P14/P32 held until requested. Universal/pricing files unchanged.

Checkpoint 10: P29–P31 drafted; E66–E70 official operational references; D043–D045 proposed reliability, recovery and implementation sequence. Next K04/K05/K06 and minimum stage-specific legal/commercial readiness, then repository preparation and P32 when explicitly requested; P14 optional and held. No code, deployment or tests. Universal and pricing files unchanged.

## Checkpoint 11 — market and opportunity intelligence
| Path | Responsibility |
|---|---|
| `research/CUSTOMER_PAIN_INTELLIGENCE.md` | Customer complaints, counterevidence, source quality and product implications |
| `research/COMPETITIVE_SUBSTITUTION_ANALYSIS.md` | Competitive capabilities, price basis, matched benchmarks, positioning |
| `research/OPPORTUNITY_VALIDATION_PLAN.md` | ICP experiments, buyer discovery, pilots, metrics and stop rules |
E71–E98 and D046–D048 added. Next Batch 12 simplified commercial operations and metering, no automated checkout. No product or customer validation performed.

## Checkpoint 12 — simplified commercial operations (2026-12-22)

| ID | Path | Purpose |
|---|---|---|
| K04 | `docs/commercial/USAGE_METERING.md` | Quotas, reservations, execution accounting, cost and reconciliation |
| K05 | `docs/commercial/MANUAL_COMMERCIAL_OPERATIONS.md` | Quotes, invoices, verified receipts, explicit activation and renewal |
| K06 | `docs/commercial/COMMERCIAL_EDGE_CASES.md` | Discounts, partial/late payments, disputes, cancellations and limits |

D049–D051 and E99–E104 govern current manual-payment overlay. No automated payment integration. K02/K03/catalog unchanged. Next legal/service/privacy readiness, repository consolidation, then prompts when authorized. All docs remain drafts; no live invoice, payment or deployment.

## Checkpoint 13 — legal/documentation framework (2026-12-23)
L01 `docs/legal/LEGAL_READINESS_FRAMEWORK.md`; L02 `docs/legal/JURISDICTION_REVIEW.md`; L03 `docs/documentation/DOCUMENTATION_AND_DISCOVERABILITY_PLAN.md`; L04 `docs/legal/LAUNCH_GATES_AND_RECORDS.md`; F13 `research/creator-knowledge/LEGAL_AND_DISCOVERABILITY_REFERENCES.md`. D052–D054 and E105–E118. Final contracts, copy, policies and customer documentation deferred until actual behavior verified, with stage-specific legal prerequisites before external activity. Next Batch 14 repository/context consolidation. P14/P32 still held until requested.

## Checkpoint 14 — repository and context preparation
C06 AGENTS.md, C07 README.md, C08 .env.example now exist; C09 `.gitignore`, C10 `context/TASK_ROUTES.md`, C11 `context/CONSOLIDATION_REVIEW.md`. D055–D057 and E119–E121 added. P19/P31 reconciled against actual documentation state. U07 amended by founder-authorized flexibility; remaining universal and pricing files unchanged. Next P32/Batch 15 on explicit request, then authorized I00/I01; P14 conditional and deferred. No app scaffold, dependency install, Git init, tests of product, or external activity.

Checkpoint 15: P32 I00–I13 task briefs, first/resume launchers, `context/SESSION_CHECKPOINT_TEMPLATE.md` and `context/archive/HANDOFF_V14.md` exist. D058–D059 recorded. Current handoff separated from history. P14 conditional. Next explicitly authorized I00 only; no implementation executed.

Checkpoint 16: D060–D061 recorded. Detailed task files `prompts/I00_MASTER.md`–`prompts/I13_MASTER.md`, shared contract, product strategy master, repository setup guide and V15 archived handoff exist. Current control documents reconciled; no code or I00 execution. P14 conditional.
