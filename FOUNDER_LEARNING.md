# Allvariant — Founder learning and operating practice (B07)

**Checkpoint 04 | Draft.** This is project-specific, not a replacement for universal LEARNING_ROADMAP.md. Objective: become capable of understanding, verifying and operating the system Codex builds while acquiring customers. No requirement to finish a course before selling. The founder's actual skill level and weekly hours are unconfirmed; adapt based on demonstrated understanding.

## 1. Learning method

For each build milestone: learn the concept, read the relevant official documentation, inspect the implementation, predict expected behavior, run a controlled fixture, intentionally cause one safe local failure, explain the result in plain English, record what remains unclear. Ask the AI mentor for reasoning and tradeoffs rather than only code. Never test learning experiments against unauthorized third-party targets. Keep code review and business decisions separate from blind execution. Short focused exercises are preferable to long passive courses.

Use a weekly log: date, milestone, concept, what I built/observed, evidence (test or commit), what I can explain, unknown, next exercise. No fixed hours assigned. Proposed planning rule: prioritize first-client work, protect time for fundamentals, and stop accepting additional service obligations when they crowd out the main learning/venture goal.

## 2. Technical practice sequence

| Milestone | Concepts | Practical exercise / evidence |
|---|---|---|
| Prospect engine | Data models, canonicalization, source policy, dedupe, confidence | Import 10 fictional records with duplicates and unknowns; explain why score and permission differ |
| Website intelligence | HTTP, DNS, origins, redirects, DOM, semantic roles | Inspect a local fixture; identify navigation and show how unsafe redirects are blocked |
| Audit engine | Playwright contexts, locators, assertions, async, timeouts | Test a local broken image/link and a healthy page; reproduce failure without brittle waits |
| Evidence engine | Determinism, artifacts, privacy, false positives | Capture expected/observed result and redact a synthetic token; demonstrate inconclusive result |
| Demo engine | React state, HTML, responsive UI, access tokens | Build preview with observed vs sample labels; verify expired link and no data leakage |
| Operations console | SQL, indexes, transactions, APIs, role access | Trace job through state machine; test duplicate dispatch and tenant access denial |
| Monitoring | Scheduling, queues, retry/backoff, idempotency | Simulate provider outage, show missed runs, avoid retry storm and restore service |
| Cloud deployment | Container/worker constraints, egress, storage, CI/CD | Benchmark local vs approved cloud runner on fixtures; compare cost and capabilities |
| AI optional | Schemas, context, model routing, evaluation, injection | Feed synthetic untrusted webpage instructions; prove they cannot change execution policy |
| Commercial delivery | Entitlements, metering, pricing, support, lifecycle | Verify Starter limits and founding price expiry in test data; calculate effective workload |

### Questions to ask before merging AI-generated code

What are the inputs and outputs? What is trusted? What can fail? How are permissions enforced outside the UI? How is a duplicate handled? What does the test actually prove? Does a blocked result become a false pass? What is the runtime cost? Can I operate it manually if a provider is unavailable? Can I explain the main module without reading every line? If not, request a brief architecture walkthrough and tests before approval. Do not claim production readiness from generated code alone.

## 3. Entrepreneurship practice

| Concept | Allvariant application | Evidence of learning |
|---|---|---|
| ICP and buyer | Agency vs SaaS vs ecommerce | Compare 3 actual eligibility-reviewed accounts per cohort; explain why one is better despite fewer defects |
| Job to be done | Customer buys reliable managed coverage | Rewrite feature pitch as outcome and explicit limits |
| USP vs moat | Personalized verified evidence and upkeep; future defensibility unproven | Identify two substitutes and reason why buyer might choose them |
| Pricing and scope | Founding offer + standard plans + private narrow Starter | Explain why reduced scope is preferable to endless discounting |
| Unit economics | Browser costs + time + payment fees + acquisition | Calculate pilot contribution and recurring contribution separately |
| Sales | Value-first, evidence-backed offer | Review actual objections after consented conversations; never invent replies |
| Retention | Useful reports and reliable service | Compare promised coverage with completed and missed runs |
| Distribution | Repeatable prospect engine, referrals and agency partners | Record stage conversion with correct denominators |
| Risk | False positives, legal boundaries, SSRF, overwork | Write one pre-mortem with mitigation and owner |
| Product judgment | Build only what improves delivery or sales | Defer one attractive but unnecessary feature with rationale |

Example: $99 pilot with 4h labor valued at $35/h, $10 allocated infrastructure and 5% fee implies $99 - $140 - $10 - $4.95 = -$55.95 contribution before acquisition and any credit. This can be a deliberately limited learning cost, not evidence of a profitable model. Compare with $399 Essential monthly using $20 direct cost, 5% fees and 3h recurring labor: $254.05 before setup, sales and overhead. Actuals will replace these assumptions.

## 4. Technical vocabulary checkpoints

Origin vs domain: origin includes scheme, host and port; scope cannot be inherited just because domains look related. Assertion vs observation: assertion is an expected condition in a defined context; an observation can require review. Browser profile vs device: a mobile viewport emulation is not proof of behavior on every physical device. Retry vs repeat: a retry is operational recovery; a controlled repeat can corroborate evidence. Idempotency: repetition should not create duplicate jobs or charges. Tenant: isolated customer context; project is a narrower access boundary. Entitlement vs authorization: subscription grants a feature, not permission to interact with an external site. Reliability: report missing and blocked checks; uptime alone is not a healthy user journey. AI evaluation: compare output to known truth and measure failure modes, not how polished the text sounds.

## 5. Future venture transfer

Keep a separate idea notebook for recurring technical friction: browser execution isolation, durable jobs, safe workflow definitions, evidence storage, cost observability, developer APIs and agent evaluations. For each, describe who else has the problem, existing alternatives, what could be defensible, and how distribution might work. Do not build a separate infrastructure company inside Allvariant before revenue. Customer data and test traces belong to agreed purposes; reuse for training or future product development requires appropriate rights and consent. Open-source work should exclude customer secrets and proprietary data. RevenueGuard/Allvariant is the practical lab, not a required path to the future venture.

## 6. Progress and review

| Topic | Status | Proof needed |
|---|---|---|
| Commercial context | Discussed | Explain managed vs self-service and offer scope |
| Prospect and website intelligence | Spec drafted | Fixture import and safety tests |
| Audit/evidence | Planned | Reproducible local findings |
| Production/service delivery | Planned | Authorized pilot and observed operating metrics |
| Future startup | Separate exploration | Problem evidence and technical learning |

No learning completion, actual programming proficiency, client results or coding progress has been inferred. Update this log only when new evidence exists. Universal files remain unchanged.
