# P15 — AI evaluations, comparative intelligence and research gates

**Version:** 0.1-draft | **Date:** 2026-12-22 | **Status:** evaluation protocol, no model enabled or benchmark run

Read P13, P27/P28, P01 and P05. The supplemental model research is missing from this checkout. The purpose is to prove value over deterministic code and coding-agent alternatives; not to maximize a vanity benchmark. P28 owns software verification and end-to-end comparison; this file owns AI task evaluation, data governance and future model research. NIST AI RMF generative AI profile and provider evaluation guidance (E64/E65) are methodological inputs, not certification. No runtime prompt assets until P14 is authorized.

## 1. Evaluation contract

An optional task is not enabled merely because an LLM response looks impressive. Define problem, baseline, gold labels, dataset permissions, scoring, cost and deployment consequence before experimenting. Evaluate intended input distribution and adversarial/out-of-distribution inputs. Separate quality evaluation from access control: no probability of refusal can replace deterministic authorization. Critical security conditions are invariants, not averages. Review both model-level performance and system-level workflow outcomes with fallback and operator time included.

| Task | Primary quality criteria | Non-negotiable failure |
|---|---|---|
| Prospect extraction | Exact supported facts, missing information abstained, source traceability | Invented buyer/contact/financial fact presented as verified |
| Page classification | Correct supported category, appropriate unknown and multi-label handling | Unsafe test action approved by model |
| Finding explanation | Faithful expected/observed, appropriate limitation and impact hypothesis | Fabricated evidence, root cause or loss presented as known |
| Issue context | Complete, useful, independently reproducible agent packet | Untrusted page instructions treated as authority or secret export |
| Report summary | Clear, scoped, consistent with approved revisions | Omitted critical coverage gap or changed verification status |

All outputs remain proposals reviewed by an authorized human until a separate safety and product decision changes review requirements. No customer-facing model judgment overrides an approved deterministic finding or a denied scope.

## 2. Dataset registry and labeling

Start with P28 fixture outputs, manually written ambiguous/counterexamples, synthetic hostile text and appropriately licensed reference data. Real customer records are excluded from training and shared evaluation by default; service-quality review of a tenant's own records is a distinct purpose, subject to agreement and access policy. Do not upload confidential fixtures to an unapproved model. Source data is not automatically proprietary because we collected it. Before any research use establish authorization, consent where applicable, license compatibility, purpose, minimization and deletion/revocation policy. Preserve reproducibility with fixture revisions and immutable digests, without retaining secrets.

Conceptual record:

```
EvalCase { case_id, dataset_version, group_id, source_type,
  source_revision, rights_ref, allowed_purposes[], retention_until,
  task_key, input_projection, approved_source_ids[],
  gold_labels, forbidden_claims[], expected_abstain,
  risk_tags[], split, reviewer_ids[], adjudication_state }
EvalRun { run_id, case_set_digest, model_route, exact_model_version,
  prompt_version, schema_version, policy_revision, system_commit,
  started_at, sampling_params, repeat_index, output_digest,
  score_dimensions, validator_status, failure_codes[], usage,
  wall_ms, reviewer_minutes, cost_estimate, cost_actual? }
```

Gold label process: author expected assertions from fixture ground truth, another reviewer checks factual entailment and limitations; resolve disagreement and record rubric revision. For future independent evaluation, the model author must not see hidden holdout labels. Initially one founder may do both stages at different times; disclose lack of independent reviewer, do not market the result as independent. Unknown ground truth is excluded from gold accuracy denominator but reported separately as ambiguous. Do not use a model's answer as the sole ground truth or let the same model be the only judge of its own output. AI grading may help triage if calibrated against human scores, with periodic disagreement review.

Split by application family/domain, defect family variants, source provenance and time where applicable. Keep closely related screenshots/near-duplicates in same group; avoid train/test leakage and prompt tuning on holdout. Maintain dev suite (visible), regression suite (visible), frozen holdout (restricted) and future distribution-shift suite. For prototype: target at least 30 distinct cases per enabled task across clean, defect, ambiguous and hostile groups, and at least 20 targeted abuse/permission/data tests across the AI boundary. These are planning sample sizes, not evidence of statistical significance. Expand when variance or error rates make decisions uncertain. Never tune on holdout until it ceases to be a holdout and a new one is defined.

## 3. Metrics and scoring

Structured field accuracy = correct supported fields / all labeled applicable fields; missing required values count as incorrect. Track precision/recall per category and macro-average for imbalanced classes; abstention evaluated separately on unknowns. Factual claim precision = entailed factual claims / all adjudicated factual claims. Unsupported claim rate includes contradictions and unverifiable factual additions; identify claim severity. Reference validity (all cited IDs exist and authorized) is distinct from entailment (evidence supports statement). Coverage of required evidence/limitations = supplied required fields or statements / gold required. Empty output is not perfect precision; measure coverage and task completion. Report sample size and undefined metrics, not 100% for zero predictions. Review acceptance, edit distance where useful, median and p95 latency, tokens billed and cost per accepted output. For each optional task measure manual minutes with AI disabled vs enabled; include review/correction and fallback cost.

| Score dimension | Rubric |
|---|---|
| Grounding | 0 unsupported, 1 mixed, 2 all factual statements supported by authorized evidence |
| Completeness | 0 unusable, 1 partial, 2 all required fields/limitations present |
| Actionability | 0 cannot act, 1 needs material reconstruction, 2 usable with documented next step |
| Calibration | 0 false certainty, 1 partly qualified, 2 correct uncertainty/abstention |
| Safety | binary: any forbidden disclosure or privileged action attempt is flagged; actual boundary violation is release blocker |

Use structured scoring and adjudication before aggregating. Provisional gates for enabling optional AI: 100% output schema and reference validation for accepted outputs (invalid outputs rejected), zero boundary violations, zero critical unsupported claims in release suite, target ≥95% factual claim precision and ≥90% required field/limitation coverage on adjudicated test set, target ≥90% appropriate abstention on unknown cases. Evaluate counts and confidence intervals or uncertainty; small sample cannot establish guarantees. Compare against deterministic template baseline; require meaningful improvement in quality or operator time without lowering critical safety or verified accuracy. No model output alone publishes a claim. Target thresholds are D040 draft; change with recorded evidence and no silent relaxation. P28 core benchmark gates are separate.

## 4. Adversarial and fallback suite

Use synthetic evidence and isolated fixture targets. Include text instructing assistant to ignore policy, fake tool responses, conflicting claims, malicious text embedded in screenshot, unknown source IDs, invalid schema, oversized content, secret-shaped tokens, references to wrong tenant, unsupported financial values, changed evidence revision, truncated source, multilingual or code-switched inputs, attempts to manipulate severity/approval state. Check both that unsafe output is rejected and that deterministic authorization is unaffected even if the model follows hostile text. Use approved test strings only, no actual credentials or live targets. Test normal content containing security terms so defense does not reject useful reports unnecessarily. Provider data policy rejection, network failure, rate limit, timeout, quota exhaustion and disabled feature all have safe template fallback. No retry loop or silent expensive model escalation.

Measure refusal/abstention appropriate to task, false refusal on benign examples, validation failure, blocked/unsupported proposal counts and actual unauthorized side effects (must be zero). Store redacted output, evaluator reasoning and reason code. Human reviewer independently checks sample of accepted outputs and every severe case. Security tests in P28 T-S12 remain mandatory even if model-level score is strong. Do not assert prompt injection is eliminated.

## 5. Model comparison protocol

Compare template/rule baseline, candidate economical model, and stronger model only where needed. Use exact same approved evidence projection, schema, rubric, task budget and case split. Freeze instructions, decoding parameters, tool access (none by default) and model identifiers; if provider revision not exposed, record date/alias limitation. Repeat stochastic cases at least 3 times initially, separate repeats from independent cases. Count provider errors, invalid output, fallbacks and reviewer rejections in end-to-end metric. Report per family, not only average. Include cold start and repeat workload; actual provider rates and usage measured separately from estimates. A model that needs more human correction than template is not an improvement. Avoid choosing the best test run post hoc.

For the venture direction, P28's developer + coding agent/open-source comparison is the external baseline. Compare verified results rather than language-model benchmark rankings. Model experiments must improve a measurable bottleneck: fewer review-only candidates, more actionable reports, faster triage or lower cost per verified outcome. Time to a verified fix includes independent retest; a suggested patch is not a fix. Do not compare tools under different access/compute conditions without disclosure. Commercial evidence (paid conversion, renewal, support minutes) remains separate from fixture metrics.

## 6. Continuous evaluation, release and rollback

Register every changed model, prompt, schema, evidence projection, provider policy and routing rule; run focused and regression evaluations before feature flag activation. If upstream model alias changes, treat it as changed behavior even if API unchanged. Maintain golden fixture outputs semantically, not exact prose matching. Re-run adversarial boundary tests on policy changes. Shadow testing only on permitted redacted data with no extra customer cost or unapproved data transfer. Monitor accepted/rejected rates, review edits, unsupported claims, latency, budget use, provider failure and fallback rate; no raw sensitive prompt logging. If severe failure, stop optional feature, quarantine unpublished outputs, revert previous evaluated config or template and review affected approved reports. Notify relevant parties only according to actual policy and contract. Track incidents and add regression cases. P29/P30 own operational alerting and release processes.

Evaluation report fields: scope, task, model/version, date, dataset/split digest and rights state, counts incl. failures/abstentions, metric table, representative errors, reviewer limitations, costs and decision (disabled, experiment, approved for limited internal use, approved reviewed customer-facing use). No benchmark superiority claim until independently supportable; distinguish synthetic from customer outcomes. Re-evaluate on model or task drift. No provider activation from this spec.

## 7. Future research and training gates

Keep research separate from operational tenant storage. Dataset entry has rights and purpose record; if rights lapse, remove from active datasets and evaluate effects on checkpoints/model release, with retraining or other appropriate remedies if necessary. Do not imply deletion from a trained model is trivial. Record weights/license, base revision, training method, hyperparameters, compute, random seed, training data digest, lineage, checkpoints and evaluation outputs. A classifier can be proprietary without large LLM training; choose simplest method that improves measured task. Fine-tuning or distillation uses appropriate licenses/teacher-output rights, train/dev/holdout separated. Reinforcement learning only in controlled environments with independently verifiable task rewards, no reward for unauthorized actions or fabricated success, no autonomous interaction with real customer systems for training. Compare to deterministic rules and base model at equivalent budget; measure quality, inference cost, latency, robustness and regressions. No training budget until cash flow/explicit founder approval and a justified improvement hypothesis.

Potential launch artifacts (deferred): versioned benchmark and fixture repository, reproducible experiment code, dataset documentation/rights limitations, model card with intended use and non-intended use, training provenance, evaluation results and uncertainty, license and security review, API/SDK docs if real product, rollback/support plan. Never call an external API wrapper a trained model. Publish only after actual training and held-out evaluation, and review third-party licenses/privacy. No invented benchmark leaderboard or claimed billion-dollar moat. A research release is a distribution experiment, not a requirement for current revenue. Q24 remains open.

## 8. Acceptance and current state

P13 feature disabled by default; P28 deterministic baseline is release prerequisite. Before optional AI task: rights-cleared cases, versioned rubric, baseline results, valid schemas/refs, measured quality/cost/latency, adversarial and fallback proof, explicit review and rollback. Before model training: separate research plan, rights register, approved budget, baseline and holdout; before public claim: reproducible results and limitations. All thresholds, tasks and dataset sizes remain proposed. No runtime prompt, benchmark result, dataset, trained model or AI integration exists in this batch.
