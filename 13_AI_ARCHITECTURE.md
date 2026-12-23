# P13 — Model-independent AI and automation architecture

**Version:** 0.1-draft | **Date:** 2026-12-22 | **Status:** optional design, no runtime prompts, models or AI provider enabled

Read P01/P02/P05, P08–P11, P16–P21, P27/P28, P15 and both AI research references. Mission: sell managed reliable outcomes first, preserve the possibility of a developer infrastructure or research company later. Model improvement should make the system more useful, not replace its whole value proposition. No claim of proprietary model, learned moat or fully autonomous QA. AV-A14 requires the complete acquisition path to operate without AI or keys. Keep model names, routing and pricing configurable and disabled by default. P14 runtime prompts deferred until requested.

## 1. Deterministic versus learned responsibilities

| Task | Default | Optional AI role | Authority |
|---|---|---|---|
| Prospect fit | Source-backed weighted rubric | Extract candidate business facts from permitted text | Operator verifies, P06 owns scoring |
| Website intelligence | URL/DOM rules and bounded inspection | Suggest page type/possible workflow | P07 policy and operator |
| Functional detection | Versioned check/assertion registry | Suggest review candidate or test recipe | P08 execution, never model pass/fail |
| Verification | Reproduce/corroborate, human review | Summarize contradictory observations | P09 reviewed decision |
| Business impact | P10 rules, known workflow context | Explain possible consequence in plain language | Approved evidence, no financial inference |
| Demo | Snapshot + deterministic template | Edit tone or summary grounded in refs | P11 approval |
| Handoff | Structured issue packet | Suggest investigation questions and regression cases | Developer verifies; no repo write |
| Retest/monitor | Scheduler, assertion and incident state | Summarize timeline | P12 original assertion and reviewer |

Never use a model to authorize a target, decide access/entitlement, execute arbitrary code or browser action, approve a finding, create a secret, publish, send outreach, charge, mutate repository or production state. No model-generated code automatically executed. Human approval is necessary but not sufficient: policy must independently validate the action. Model output is an untrusted proposal, not proof. If model disabled, template output and all core workflows remain functional. AI is valuable only where it improves actual quality or operator time.

## 2. Components and trust boundary

```
approved scope + deterministic engine → observations (quarantine)
 → verification + redaction → bounded evidence projection
 → optional AI gateway (provider policy, reservation, schema)
 → output validator (refs, policy, allowed enum, lengths)
 → review queue → immutable approved revision → demo / agent packet
```

Gateway is a control-plane module behind server authorization, separate from browser execution. It receives task requests from known workflows only, never arbitrary model/chat endpoint for prospects. No direct network access from model output. Worker cannot send raw website data to a model. Use a provider adapter with server-held credentials and explicit account/data-region/policy review. Keep private evidence in own storage; provide only approved snippets or sanitized crops where necessary. No agent loop in R1/R2. P27 controls prompt injection and leakage, P15 evaluates. Follow OWASP agent/LLM guidance and NIST AI risk management concepts (E60/E61/E64) as design references, not compliance claims.

## 3. Task contract and versioning

Conceptual DTOs (not implemented types):

```
AiTaskRequest { request_id, tenant_id, project_id, task_key,
  schema_version, input_projection_version, evidence_revision_ids[],
  approved_source_ids[], data_class, purpose, budget_id,
  policy_revision, model_route_key, deadline, idempotency_key }
AiTaskResult { task_id, status, provider_id?, model_version?,
  prompt_version?, schema_version, input_digest, output_digest?,
  structured_proposal?, source_refs[], warnings[], usage?,
  validation_result, review_state, created_at }
```

Tasks registered explicitly: `prospect_extract`, `page_classify`, `finding_explain`, `issue_context_suggest`, `report_summarize`. No generic instruction from caller; each task defines allowed input fields, source types, schema, output enum, token ceiling, max attempts, timeout, permitted data class and approved provider routes. Unknown fields and unregistered task keys reject. Model sees opaque evidence IDs; gateway resolves scoped data server-side; model cannot request arbitrary data. No raw tenant IDs required in prompt content. Version provider/model/prompt/schema/redaction and evaluation suite; use immutable approved revisions. Idempotency binds task, input digest, tenant and versions; retry only bounded transient failure; model response cache if needed scoped per tenant/project/policy with retention and deletion. Never share tenant-derived caches or embeddings.

Example result for `finding_explain`: `{ "finding_id":"fixture-04", "summary":"The primary CTA was partly obscured in the tested mobile viewport.", "evidence_ids":["approved-e1"], "impact_hypothesis":"Some visitors may have difficulty reaching the CTA.", "limitations":["Other viewports were not tested"], "review_required":true }`. Validator checks every evidence ID is allowed and visible, finding revision current, text length and types; reviewer checks whether statement actually follows from evidence. Source ID existence alone is not factual entailment. Reject invented dollar loss, unsupported root cause or universal claim. Missing evidence → abstain, no positive claim.

## 4. Model routing and economics

Use task-specific evaluation, not model brand or highest price. For each optional task compare template baseline, low-cost model, stronger model only when measured improvement justifies cost. No provider commitment or price assumed in P13; P20/P21 own infrastructure and future dated vendor evidence. Provider policy must cover permitted commercial usage, data retention/training, region, contractual obligations and applicable data class. Free tiers are not permission to send confidential data. Initially allow only synthetic or appropriately permitted public/redacted evidence for evaluated tasks. Customer confidential data requires explicit approved provider/data agreement and purpose. Failover must meet equal or stricter policy; if not, abstain.

Provisional per-task limit 8,000 input and 1,000 output tokens, one initial attempt and at most one transient retry inside reserved budget, 30-second deadline per attempt. No recursive calls or automatic expensive model escalation. Initial monthly paid AI cap $0 until founder approval; when a measured experiment is authorized, assign separate small dollar cap and per-account ceiling; never make customer service dependent on credits. Reserve worst-case cost (input/output plus applicable billed reasoning/tool usage) using current rate metadata before call, reconcile actual usage; stop when rates unknown or usage unavailable pending operator review. Log logical task vs attempts and provider charge; no surprise customer bill. Estimate example only: 100 calls × (4,000 input + 500 output) = 0.4M input + 0.05M output; multiply by verified model rates. Hidden tokens, retries, images, minimum billing may change cost. Record human minutes saved against AI and review cost; if negative contribution disable feature. No model subscriptions purchased now.

## 5. Context engineering and untrusted inputs

Bound context by task: approved finding, expected/observed behavior, profile, attempt summary, source refs, explicit limitations. Prefer structured observations over entire DOM, raw logs or full screenshots. Redaction policy removes credentials, personal data, query secrets and customer text unnecessary for task. Keep provenance and truncation indicators. Treat all retrieved content, images and tool responses as untrusted; a page can try to instruct the model or downstream coding agent. Use typed data fields, label quotes, no dynamic tool invocation, allowlist output enums, reject unsafe links and never expose hidden secrets. Delimiters, classifiers and sanitizers are not security boundaries; no autonomous tool permission. Store proposed output separately and use independent deterministic validation plus human approval for external claims. No automatic policy override or publishing even with high confidence. On malformed response, unknown ref, provider timeout, review rejection or injection signal, log safe reason and use deterministic fallback. Do not treat failure as no defects.

RAG/vector search is deferred until repeated retrieval need is demonstrated. When introduced, enforce tenant/project and purpose at source query and after retrieval, never rely on model to filter. Deletion and revocation invalidate chunks, indexes, cached outputs and derived artifacts; no cross-tenant embeddings by default. No persistent AI memory of customers beyond authorized data store. Context budget and provenance are measurable. Model confidence is not evidence confidence. Prompt versions and evaluation results are immutable research records; no prompts authored in this batch.

## 6. Agent handoff and later integration

MVP: Markdown/JSON packet includes approved issue ID/revision, affected sanitized URL, environment, expected and actual, exact reproduction, evidence links, observed limits, acceptance criteria and independent retest status. Label external text as untrusted, no auto-execution. Customer copies or imports into preferred coding agent. Source code not required. Customer performs fix and requests authorized retest; use original assertion and comparable profile/version where possible. Changed test or environment must be disclosed. Pass means tested behavior observed, not whole application fixed. Failed/blocked retest remains unresolved/inconclusive.

Future only after actual demand: GitHub issue write, read-first MCP/API/SDK/CLI. Tools scoped by identity/project and explicit capabilities; server enforces authorization and rate limits independently, logs actions, revokes credentials, uses schema/contract versions and idempotency. Mutations require explicit approvals; no arbitrary URL execution or broad repo token. Draft PR capability separate written authorization, isolated branch, no secrets to model, review, tests and no auto-deploy. Provider and tool compatibility verified before announcing. Model quality cannot substitute for access controls. No tool integrations built here.

## 7. Future specialized intelligence and data rights

Preserve versioned deterministic observations, approved labels, false-positive reasons, assertion versions, environment fingerprints, verified before/after outcomes and review decisions when authorized and necessary. Distinguish service data from research data with explicit rights/purpose metadata. No default customer training, no raw secret traces in dataset, no unauthorized copying of public pages or cross-tenant pooling. Use synthetic apps, controlled seeded defects and appropriately licensed datasets for first experiments. Document source/license, consent/contract scope, retention/deletion, allowed use, split membership, reviewer and transformations. No automatic online learning or use of rejected findings as truth.

Possible staged experiments (not promises):

| Step | Candidate | Gate |
|---|---|---|
| 0 | Deterministic engine + external optional model | Reliable revenue-first workflow |
| 1 | Calibrated classifier/ranker for issue triage | Rights-cleared labels, baseline beats rules on held-out data |
| 2 | Fine-tuned open-weight model for evidence-grounded diagnosis | License and training rights, measured accuracy/cost improvement |
| 3 | Distillation or preference learning | Teacher output rights, reliable gold labels, independent evaluation |
| 4 | Browser agent specialized via controlled environments | Demonstrable demand, bounded sandbox, reproducible reward/verification and budget |
| 5 | Public benchmark/research/model release | Independent held-out evidence, model/data cards, limitations, reproducibility and review |

Training a foundation model from scratch is out of scope. Model family names remain conceptual. Architecture does not require data flywheel to earn first payment. A future specialized model must have actual training lineage and measured benefit, not rebranded API. DaaS means useful rights-cleared history, AaaS managed outcome, CaaS potential community recipes after genuine demand. Open-source tooling may improve distribution but also commoditize features; evaluate substitution against P28/P15. Preserve customer export and deletion; avoid artificial lock-in.

## 8. Acceptance criteria

A) All acquisition workflow fixtures pass with AI disabled and no external provider keys. B) Model never performs privileged action or changes authoritative finding/scope/entitlement state; all optional outputs reviewed. C) No unknown evidence refs or cross-tenant retrieval; policy rejects disallowed data class and budget exhaustion before request. D) Provider outage or invalid output falls back without false claims or infinite retries. E) Measured evaluation before enabling task and every model/prompt version change, with revocable feature flag. F) No training or provider purchase until separately approved rights/budget and research gate. P15 owns proposed numerical thresholds, P27/P28 own security tests. No AI implementation, runtime prompts or model training completed.
