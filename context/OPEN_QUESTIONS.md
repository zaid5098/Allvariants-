# Allvariant — Open Questions and Evidence Queue

**Version:** 1.1 | **Date:** 2026-12-22 | **Status:** Open research and decision queue

Priorities refer to the affected milestone, not a demand to resolve everything before any progress. **Gate** = resolve before the named activity; **Material** = resolve before commitment/design is locked; **Watch** = monitor when evidence becomes available. Owner means responsible workstream, not an independently operating person or background agent. No item is resolved merely because a plausible answer exists in chat.

| ID | Priority / gate | Question | Evidence or action | Owner / related docs |
|---|---|---|---|---|
| Q01 | Material / M1 | Do web/software agencies, SaaS/AI teams and ecommerce operators buy our managed scope, or prefer internal testing/cheap apps? | Compare published services, actual reported usage and alternatives; then paid conversations | Business / B02–B04 |
| Q02 | Material / M1 | Which buyer segment can be reached fastest with credible evidence? | Compare agency portfolio access, direct SaaS and store fit, authority and likely purchasing friction | Business / B04, P06 |
| Q03 | Gate / M2 | Which discovery sources permit collection, enrichment and reuse? | Review terms, robots directives where relevant, access and usage rules; use manual imports where necessary | Research / P06, P27 |
| Q04 | Gate / M2 | Which prospect checks are permitted, read-only and useful without account access? | Define target scope, limits, request budget, consent boundaries and prohibited flows | Engineering / P07–P09, P27 |
| Q05 | Material / M2 | Can public checks reveal enough meaningful issues to sell, not just generic scores? | Benchmark on controlled fixtures and permitted representative sites; record abstentions | Engineering / P08–P10, P28 |
| Q06 | Material / M2 | How will we distinguish test failure, actual defect, anti-bot block and expected dynamic variation? | Taxonomy, retries, manual review, reproducibility and controlled fixtures | Engineering / P09, P28 |
| Q07 | Gate / M4 external sharing | What evidence can be captured and shared safely? | Screenshot/trace redaction, sensitive data exclusions, retention, access and noindex checks | Security / P09, P11, P27 |
| Q08 | Material / M3 | What stack and browser execution environments are compatible and economical? | Official current docs, small compatibility tests, measured run times, quotas and commercial terms | Architecture / P16, P20–P21 |
| Q09 | Material / M3 | What cash budget, hardware, Codex quota and founder hours are available? | Founder confirmation when spending or schedule decisions need it; use local-first/no-new-spend assumption for planning only | Founder / B01, B05 |
| Q10 | Material / M3 | Is AI necessary for any workflow, and what data can a model process? | Deterministic baseline vs evaluated model benefit; pricing, retention, data-use and opt-out terms | AI / P13–P15, P20 |
| Q11 | Gate / M5 sale | What exact pilot/recurring prices, included journeys, frequency and support boundaries can we deliver? | Workload scenarios, competitor evidence, scoped written offers, buyer feedback | Commercial / B05, K01–K06 |
| Q12 | Gate / M5 outreach | What outreach laws, provider rules and opt-out/address requirements apply to India-to-US B2B outreach? | Current authoritative sources, qualified review where necessary, approved contact and suppression process | Business/legal / B06, legal register |
| Q13 | Gate / M5 paid delivery | How will the founder receive US payments and handle invoices, taxes and export-of-services obligations? | Verify processor eligibility, entity/account needs, fees, settlement, applicable rules with qualified professional | Commercial/legal / B05, K05 |
| Q14 | Gate / M5 paid delivery | Who may authorize a site's interactive/recurring checks, and what is the agreed scope? | Written authorization covering agency/client responsibilities, permitted targets, actions, schedule and termination | Operations / P12, P27, terms |
| Q15 | Gate / M5 paid delivery | How will customer data be isolated, protected, retained and deleted? | Data inventory, threat model, access controls, provider terms and verified tests | Security / P17, P24, P27, legal |
| Q16 | Material / M6 | What happens when a selector changes, runner fails or incidents repeat? | Maintenance and error budgets; separate platform failures from site failures; recovery and runbook tests | Engineering / P12, P29–P30 |
| Q17 | Material / M6 | How much recurring human effort is acceptable? | Actual minutes per client, maintenance and support, agreed service windows; revise prices/scope if needed | Founder / B05, B01 |
| Q18 | Watch / public brand release | Is Allvariant available for intended trademark, domain and business use? | Appropriate clearance and domain check before irreversible brand spend; keep configurable meanwhile | Founder / D001 |
| Q19 | Gate / commercial publication | Do guides, UI words, claims, pricing page, FAQ and legal policies match actual behavior? | Real-product review, claim evidence map, plan catalog, legal review; remove unsupported claims | Product/content/legal / W/H/K/legal/review register |
| Q20 | Watch / after recurring delivery | Does brand protection or future developer infrastructure merit separate investment? | Actual founder bandwidth, technical learning and opportunity evidence; separate project decision | Founder / D015 |

## 2. How to handle the queue

Do not interrupt useful research to ask every unresolved question. Proceed with reversible assumptions and mark them explicitly. Obtain founder confirmation when a decision commits money, material ongoing workload, customer obligations or a non-reversible architecture choice. External testing or access requires appropriate permission regardless of project priorities. Research current facts when material; never replace authoritative data with a guessed price, term or legal conclusion.

For each resolved item, append date, answer, evidence reference, decision ID and affected documents. Status may be Open, Investigating, Resolved, Deferred or Superseded. Do not claim a question is resolved until its evidence exists. At this checkpoint all 20 items remain open or deferred by gate. Q01/Q02 are investigating: B02–B04 and E01–E22 establish offerings and vendor-reported adoption, but no Allvariant purchasing outcomes. Q03 has directory candidates, not terms clearance. D019 records broader audience; no paid pricing or other question resolved by desk research alone.

Batch 03: Q11 has a proposed plan catalog and scope (D023; B05/K02/K03), not yet approved or benchmarked; Q13 has payment-provider candidates but no verified account or tax determination; Q17 has 3/5/8 recurring hours per month per tier as an internal hypothesis. All remain open.

Batch 04: Q03/Q04 have P06/P07 source-policy, bounded inspection and authorization drafts, not live permission or verified security. Q11 has D025/D026 founding/private quote direction, still requires real delivery and pricing evidence. Q12 has FTC source E30 and B06 checklist; India-to-US obligations, sender identity/address and provider permission remain open. P08–P11/P27/P28 must complete checks, evidence, impact, demo and safety verification.

Batch 05: P08–P11 supply draft answers for Q04–Q07, including shared budgets, verification, severity, coverage, retention and private sharing. All remain open pending actual fixture benchmarks, P27/P28 security/redaction/access tests, source clearance and representative permitted audits. Q08/Q10/Q17 remain open; no paid model or provider commitment.

Batch 06: Q14–Q17 now have P12 draft contracts for authorization, scheduler, incident recovery, retention and cost/labor measurement; still unverified. Add the following research questions:

| Q21 | Material / before R2 | Does the portable issue packet actually help users of coding agents reproduce and fix defects? | Controlled fixture comparison of agent with vs without packet; record time, accuracy, and independent retest | P28/agent handoff |
| Q22 | Material / before paid cadence | Can selected runtime enforce safe egress, isolation and realistic schedule/cost limits under load? | Verify provider terms and compatibility; fault injection, DST, leases, cost benchmark | P16/P20/P21/P27–P29 |
| Q23 | Watch / optional venture | Does Allvariant outperform coding-agent + open-source alternatives on cost, convenience or verified outcomes? | Reproducible substitution benchmark, real paid feedback and retention | P01/P15/P28 |
| Q24 | Deferred / before model research | What rights-cleared data and evaluation environments exist, and is specialized training worthwhile? | Dataset rights/lineage, baseline and holdout design, measured uplift and training economics | P13/P15/research strategy |

No question resolved by documentation alone.

Batch 07: Q08/Q22 now have P16/P20/P21 desk research and conditional selection; no live provider compatibility, commercial account approval, network-isolation proof or measured cost. Q15 remains open until P27/P28 and actual tenant/retention/restore tests. Q09 hardware and founder spend remain unknown. P17 conditional DB invariants and P18 contract tests required before paid deployment. Q07 grant TTL proposal D037 reconciles default/max pending security review.

Batch 08: Q04–Q07/Q15/Q22 now have P27/P28 proposed security and test gates, unresolved until actual controlled tests and manual provider settings pass. Q21/Q23 comparative protocol drafted, no data. Q24 rights/model research deferred; P13/P15 optional AI tasks remain disabled pending evaluation and budget approval. P27 63-item coverage register is NOT TESTED, not a completed audit.

Batch 09: P22–P26 define provisional functional navigation, components, states and report projections; route/query additions, accessibility, operator and recipient usability, actual safe rendering and export tests remain open. Q25 (before external outreach): can a recipient understand actual scope, findings, limitations and next step without operator help, and can a developer use the approved packet? Test controlled fixtures and later consented feedback; no assumed results. Q26 (dedicated later design phase): founder review of brand, references, typography, colors, visual direction, motion and landing-page narrative based on working product; no need to resolve before core coding. Name clearance and minimum customer-facing credibility still required for launch.

Batch 10: Q16/Q22 have P29/P30 fault/recovery contracts and P31 sequence; still open pending measured runner compatibility, actual fault tests, alert delivery and restore drills. Q09/Q17 remain open pending actual local hardware/Codex capacity and workload. Q27 (before paid recurring): can actual backup/restore meet agreed data loss and recovery needs without resurrecting revoked grants or jobs? Verify isolated restore, object integrity, usage and revocation reconciliation, actual RPO/RTO and founder support capacity. No operational or legal gate cleared.

## Batch 11 validation additions
- Q-M11: Which segment actually has recurring budget and a safe, bounded service scope? Open; validate buyer conversations and paid pilots, not Reddit votes.
- Q-M12: Does our verified result save human effort versus existing tools or DIY agents? Open; matched fixture and pilot comparisons.
- Q-M13: Can manual commercial invoicing, international payment eligibility, tax/export compliance and records be handled appropriately from India? Open; verify current provider terms and qualified local advice before payment. No automated checkout needed initially.

## Batch 12 remaining questions
- Q-M13 remains open: confirm actual business structure, merchant eligibility, full applicable KYC, purpose code, bank and remittance documentation, tax/export/service invoice treatment and buyer onboarding. No code selection or tax conclusion made.
- Q-M14: agree written payment due dates, cancellation/refund terms, notice/grace, founding-slot reuse and any negotiated midterm scope changes before accepting payment. Proposed defaults are not signed terms.
- Q-M15: prove atomic reservations, actual cost attribution, provider failure credits, service expiry, payment reconciliation and tenant controls with fixtures and selected deployment adapter; no tests yet.

## Batch 13 open review
Confirm legal entity and postal address, trademark clearance, tax/export and payment eligibility, contract governing law and liability, signature provider suitability, recipient jurisdiction rules, actual data map and transfers, vendor DPAs, retention, incident clocks, accessibility obligations and claim evidence. Qualified counsel/CA review pending.

## Batch 14 preflight (still open)
- Q08/Q09/Q22: I00 confirm actual machine OS/architecture, available RAM/disk, Node/pnpm/Git versions, browser sandbox/network isolation support, Codex quota and private repo path. No installation or provider selection by assumption.
- Q19/Q13/Q14: preserve legal/contract/authorization gates before real outreach, customer data or payments; review only at relevant stage. Documentation alone is not evidence of compliance.
- P14 remains conditional on a justified optional model task; P32 now drafted. I00 approval and actual environment evidence outstanding. No new customer or technical validation claims.

## V16 restoration gaps

- Recover the artifacts listed in the context index from the complete archive. Resolve catalog discrepancies before implementing exact paid limits or publishing offers, and verify research provenance before relying on its evidence.
- Review D062 and resolve founder administration scope and capability ownership before scheduling it. Verify privileged authentication and audit requirements at the applicable implementation gate.
- Use the inventory in progress for I00. Confirm sandbox and independent network containment and resolve the remaining budget and toolchain questions at the relevant milestones.
