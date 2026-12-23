# Allvariant — Product vision (P01)

**Checkpoint 06 | 2026-12-22 | Draft planning specification**

Owner: product. Read B01–B07, P06–P12, `../engines/AGENT_HANDOFF_AND_REMEDIATION.md`, K02/K03 and the two research addenda before changing scope. This document owns product purpose, audience, release boundaries and outcome definitions, not detailed algorithms or implementation prompts. All features are proposed until implemented and verified.

## 1. Identity and operating model

Allvariant is a managed web reliability, quality and remediation intelligence service. The buyer delegates a bounded recurring QA function; Allvariant configures checks, executes them, reviews findings, supplies actionable evidence and maintains agreed coverage. The customer or their chosen developer/agent controls application changes. An eventual self-service developer product is an option, not the current business model. The initial US revenue target remains first payment as soon as practical, then four to five recurring accounts producing roughly $2,000–$5,000 gross MRR with controlled founder workload. No revenue or adoption has yet been established. Use a configurable working brand; no name clearance or launch claim.

**Proposed one-line positioning:** Managed QA for modern web products, with verified evidence your developers and coding agents can act on.

**Customer promise:** For the explicitly agreed journeys, environments and testing cadence, provide recorded observations, verified incident evidence, clear coverage gaps and independent post-fix retests. This is a bounded service, not insurance, revenue recovery, comprehensive security testing, a guarantee of uptime, or unlimited engineering. Actual performance claims require Q01/Q02 review and recorded tests.

## 2. Audiences and jobs to be done

| Segment | Job | First observable value | Paid service extension |
|---|---|---|---|
| Web/software agencies | Deliver dependable sites without repeating manual QA across accounts | Private portfolio-relevant report from eligible public pages | Authorized multi-project QA, white-label reports, scoped maintenance |
| SaaS and AI product teams | Keep onboarding and key user workflows working as releases accelerate | Verified public experience defects and evidence | Dedicated test accounts, approved journeys, release checks and retests |
| Commerce businesses | Detect failures in customer journeys before they persist | Verified public navigation/rendering findings | Approved search, cart and checkout-navigation recipes, no real payment by default |
| AI-assisted founders and developers | Give their coding agents precise evidence and verify the fixes | Portable agent-ready issue packet | Recurring regression coverage and independent retest history |

The final row is a cross-cutting cohort, not a claim that all users of coding agents can afford a managed plan. Prioritize launched products, business impact, reachable owners and capacity to act on findings. Platform support is capability-based, not restricted to Shopify or framework logos. Native mobile, desktop apps, arbitrary infrastructure/security testing and internal systems are outside initial scope. SaaS login/signup functionality is not inferred from a public login page; authorization is required before interactive or authenticated testing.

## 3. Product surfaces

- **Acquisition Studio:** manually source/import prospects, score fit, approve scope, inspect bounded surfaces, verify evidence, generate one reusable personalized report with copyable issue context and a private CTA. It should operate locally on fixtures before any external execution. It must not send outreach automatically, trigger tests when a recipient opens a report, or create fake defects to increase conversion.
- **Operations Console:** founder/operator workspace for authorization, scope revisions, budgets, job states, review, evidence redaction, publication and revocation, test configuration and service lifecycle. Later supports contract configuration, usage and labor accounting, notification queues and offboarding. It is not a generic CRM or autonomous salesperson.
- **Client Portal:** authorized tenant/project users see agreed coverage, run history, verified incidents, reports, limitations, permitted retest requests and issue exports. Agency downstream users see only assigned projects. Secure minimal delivery may precede a full portal; no multi-tenant deployment before isolation is verified.
- **Execution and intelligence core:** reusable policy gateway, website observation, check registry, browser runner, artifacts, verification, scoring, monitoring and export. It must work with no LLM or paid inference configured. Adopt optional model capabilities only when evaluated, cost-bounded and grounded.

## 4. The closed loop

1. Discover a commercially suitable account and record sources.
2. Decide whether the specific target and activity are permitted. Unknown or denied scope stops execution independently of fit.
3. Observe and test eligible surfaces under a bounded, versioned plan.
4. Record failures, inconclusive results and coverage; reproduce material candidates when permitted.
5. Review evidence, privacy, confidence and business relevance; approve an immutable external snapshot.
6. Publish a private personalized demo or client incident; allow issue export to the customer's preferred developer/coding agent.
7. After a fix is reported, run an independent authorized retest of the original expected behavior; do not equate code merge with resolution.
8. For subscribed customers, maintain the approved schedule, compare outcomes, detect recurrence and report coverage honestly.

The same loop serves managed clients and may later become a developer API. A public demo is a snapshot of approved evidence, not remote access to the engine. Any simulated walkthrough must be clearly labeled separately from real findings.

## 5. Why customers might continue paying

Free and paid coding agents already generate tests, perform audits and propose patches; a dashboard wrapping a prompt is not durable differentiation. The initial advantage hypothesis is managed execution, credible outside-in evidence, convenient setup, reproducible issue packets and accountable follow-through. Compounding value may arise from project-specific approved test definitions, historical baselines, verified fixes, reusable recipes and learning from appropriately licensed or authorized data. Customers must retain export and deletion rights as agreed; do not deliberately trap them. Community, DaaS, model research and APIs are future options rather than current product claims. No training on client data by default.

### Substitution benchmark (future work)

Compare Allvariant against a competent developer using a coding agent plus open-source testing tools on the same permitted fixture projects and task budgets. Measure time to first verified issue, false positives, known-defect recall, human setup/maintenance minutes, complete evidence packets, independent retest success and cost per valid outcome. Include negative cases and cases with no defects. Record model/tool versions, operator experience, sample size and failure modes. If no meaningful convenience or quality improvement is shown, remove or redesign the feature rather than merely rebrand it. The benchmark is a product decision tool, not a marketing claim until reproducible.

## 6. Product principles

- Evidence first: observations, hypotheses and confirmed defects are distinct; no fabricated impact or financial estimates.
- Authorization first: allowed activity, safety and tenant access outrank pricing and commercial attractiveness.
- Reliability: no false green status for skipped, blocked or inconclusive executions; show time and configuration of last valid observation.
- Convenience: configure once within the agreed scope; operator maintains coverage, client receives concise actionable evidence, exports and clear next actions.
- Modularity: provider-neutral runner, typed versioned contracts and portable export. No universal orchestration platform or custom model required before revenue.
- Honest future direction: research releases, benchmark datasets, fine-tuned models, API/MCP and self-service require separate evidence, safety and commercial gates. Never label an external API as our proprietary trained model.

## 7. Success criteria and product boundary

Acquisition gate: controlled known-defect and healthy fixtures pass, approved private reports show real evidence and explicit coverage, and an agent-readable issue export can be consumed without exposing secrets. Commercial metrics: first paid pilot, repeatable delivery, measured time per account and actual renewals. Reliability metrics: independently reproduced findings, artifact completeness, denied and inconclusive runs, verification latency, cost and scheduled coverage. No numerical marketing target is established before measurement. P05 owns release sequence; P02 owns traceable requirements. The plan catalog owns numerical commercial allowances, not this vision. Security for Allvariant is mandatory; offering codebase security audits to others is deferred and separately scoped.
