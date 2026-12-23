# P26 — Report and evidence delivery specifications

**Checkpoint 09 | Functional draft; report styling and final copy deferred**

Reports are approved evidence snapshots, not autonomous AI narratives or comprehensive certifications. P09 owns verification, P10 impact, P11 snapshot/grant, P12 coverage/incident lifecycle, P17/P18 persistence and access, P27/P28 security/testing. P22/P25 define presentation behavior. K03 owns effective commercial scope. This document defines report types, data and delivery obligations, not a PDF implementation or final visual template.

## 1. Report types and release scope

| Type | Audience | Timing | Required contents |
|---|---|---|---|
| Internal audit review | Authorized operator | R1/R2 after attempt(s) | All eligible outcomes, candidate/verified findings, coverage, reasons, source revisions, meter and redaction review |
| Prospect assessment | Scoped grant recipient | R2 after approval | Approved limited public observations, coverage, evidence, conditional relevance, proposed service and optional eligible offer |
| Verified incident | Authorized client/developer | R3/R4 per verified event | Observed/expected, scope, evidence, severity, reproducible context, next action and status |
| Retest report | Authorized client/developer | R3/R4 on completed review | Original assertion and reference, relevant environment/build, retest result and limitations, review decision |
| Pilot closing report | Authorized pilot customer | R3 at agreed close | Agreed vs actual coverage, verified issues and retest status, gaps, recommended ongoing scope and approved next step |
| Weekly summary | Authorized recurring client | R4 within agreement | Reporting window, expected vs valid coverage, result/gap counts, verified incident changes, next actions and service notes |
| Agency report | Entitled project viewer/admin | R4 when contracted | Project-scoped approved content and authorized branding, no other client records, billing or internal operator fields |
| Internal service economics | Owner | R3/R4 as data exists | Logical/physical usage, actual provider costs, measured operator time, assumptions separate from observations |

Release first with local HTML preview and portable issue packet. Private hosted HTML is primary recipient format once security gate passes. PDF export and white label are conditional on safe renderer and agreement, not prerequisite to first local vertical slice. Transactional email summary links to secure report; no sensitive raw attachments by default. Avoid requiring a separate report for each minor observation; use versioned snapshot and meaningful incident/digest lifecycle.

## 2. Logical report view model

This is a projection contract, not an independent DB schema. Reconcile exact names with P11/P17/P18 before coding; do not duplicate authoritative tables. Build DTO through server-authorized projection with explicit allowlist per audience.

```
ReportView {
  report_id, revision, report_kind, schema_version, template_version,
  audience_mode, approved_at, generated_at, window_start, window_end,
  display_timezone, property_labels[], scope_summary, coverage,
  findings[], incidents[], retest_summaries[], limitations[],
  proposed_actions[], service_note?, offer_ref?, expires_at?,
  source_revision_refs[], approval_state, content_digest
}
CoverageView {
  unit, expected_due?, valid_completed?, pass?, fail?,
  blocked?, skipped?, missed?, inconclusive?, canceled?, infra_error?,
  pending?, not_applicable?, planned_check_count?,
  profiles[], sampled_surface_count?, last_valid_observed_at?,
  coverage_definition, exclusion_notes[]
}
ReportIssueView {
  issue_id, revision, title, verification_state, severity,
  confidence_band?, observed_at, environment_label,
  observed, expected, conditional_implication?, reproduction_steps[],
  evidence_refs[], limitations[], next_action?, hypothesis?, acceptance_criteria[]
}
```

Optional metrics are omitted/marked unavailable, never initialized to zero because data missing. Source refs are opaque safe references; raw internal DB metadata and secrets not exported. Use exact P09/P12 states and data provenance, include check/schema/template versions, UTC timestamps and human-readable timezone. P10 owns severity/confidence; do not calculate new score in report renderer. Immutable approved snapshot references exact source revisions and content digest; publication/access state separate from content. Revision correction is explicit, with old access revoked where needed, not overwriting historical evidence. Scope and approval checked again on generation/export/delivery; no extra browser scan by renderer.

## 3. Coverage, timing and metric rules

For recurring cadence, expected due logical occurrences = occurrences due in active agreed scope for selected interval according to P12; no duplicate attempts. Pending future slots not due and not gaps. Canceled/skipped count as gap if already due under frozen expected schedule; agreed future pause not counted as expected. Keep schedule-version and reason distinctions. Valid completed = conclusive pass + fail at the selected counting unit; if a run has partially valid assertions, show assertion-level observations separately from occurrence-level completion. Don't sum units or categories that overlap. Document P12 precedence mapping before implementation; any ambiguous case labeled partial/unavailable rather than invented reconciliation. Failed sample is not necessarily verified incident. Incident counts deduplicate by stable incident ID/state and time range, not assertion failures. Compare compatible recipe/profile versions only; explicit baseline change creates discontinuity.

Report coverage ratio valid completed / expected due only if denominator nonzero and complete counting set known. Sampled pass ratio pass / valid completed, not uptime. A one-time prospect audit uses planned/applicable/conclusive check counts with explicit unit (e.g. check-profile execution), not recurrence denominator. Percentages display counts and rounding; empty denominator renders “Not enough observations”. Last attempted and last valid observation separate. Performance values include unit, profile, environment and sample count; no real-user claim for lab data. No revenue-loss estimates or claims of full accessibility, penetration test coverage or guaranteed resolution. Conditional impact descriptions link to observed evidence and limitations.

Synthetic example only: 20 due occurrences, 14 pass + 2 fail, 2 blocked + 1 missed + 1 inconclusive; 16 valid, 80% coverage, 87.5% sampled pass. Two failed observations could correspond to one verified incident or no verified incident yet; actual review determines. Do not show those numbers in production unless from real approved observations.

## 4. Evidence and agent-ready packet

Report must let reader understand finding without image; include expected/actual, affected permitted route, timestamp, environment, approved reproduction and limitations. Screenshots include accessible caption/alt, sanitized crop only if context not misleading, original evidence digest/provenance internally retained per policy. Comparison pairs identify before/after and compatible setup; absence never replaced with generated evidence. Never publish raw secrets, credentials, full unredacted traces, personal information, private prospect data, hidden internal scoring or unauthorized client names. Artifact grants checked separately, retention expiry displayed; preserve approved summary only if permitted.

Markdown and JSON exports follow handoff addendum and P18. Include schema/version, finding revision, observed vs expected, bounded safe reproduction, approved evidence refs, conditional impact, hypothesis clearly distinguished from fact, acceptance criteria, retest expectation, limitations and sharing notice. JSON validated and Markdown escaped so untrusted page strings cannot masquerade as agent instructions. Do not embed executable commands or untrusted HTML from website in prompt-like export; treat website text as data, omit unsafe excerpts. No automatic external agent invocation, repository writes or fix guarantees. Export requires separate access permission, revalidation and safe projection. Downloaded content cannot be recalled; warn if retention/revocation or customer third-party agent policy relevant. Use stable filenames from safe IDs/revisions, never raw user URL, secrets or path components.

## 5. Rendering and delivery contracts

HTML: controlled template and build assets, semantic headings/lists/tables, accessible evidence, safe text rendering, no external network on view; same approved projection as other outputs. Private pages no third-party fonts, analytics, remote target markup, trackers or raw hidden DTO. CSP, private/no-store, no-referrer, noindex and independently authorized assets per P27. Local fixture preview clearly labeled and not externally shareable. All actual vs proposed/simulation distinctions survive exports. No simulated reports by default.

PDF (later optional): server-controlled local rendering from approved DTO in isolated process; no arbitrary URL rendering, external resource fetch or uncontrolled file access. Embed only approved assets; no secrets in metadata, file names, links or attachments. Recheck entitlement/access before generation and download. Include report ID/revision, observation window/timezone, limitations, evidence captions and page numbers. Repeat table headings; allow text wrapping and pagination without clipped important evidence; check legibility and text extraction. No false claim of tagged accessible PDF until verified; offer accessible HTML as equivalent. Static PDF cannot be revoked once downloaded; avoid for sensitive bearer shares, and clearly state dated snapshot status. Report output is not a legal certificate. PDF visual direction selected with founder later; renderer choice subject to P20/P27/P28 validation.

Email: send only approved redacted title, property label if authorized, observed time, state, safe short summary and secure link. No raw screenshots/logs or payment/credential data, tracking pixel or sensitive detail in subject. Recipient/project checked at delivery, distinct transactional and outreach flows. Idempotent event and bounded retry per P12; record sent/failed only from actual delivery state, no inferred reading. Email failure doesn't erase approved report. No bulk outreach automation. White label allowed only if effective plan and approved branding/rights; no agency access to unrelated customer data or misleading claims of affiliation. Internal service fees and costs never in downstream viewer export.

## 6. Acceptance and review

| Case | Required evidence |
|---|---|
| Same source revision renders twice | Equivalent content/digest; no new external execution; explicit template revision |
| Mixed valid and missing coverage | Correct unit/denominator; unknown, partial and missing reasons visible; no false green |
| Candidate and verified findings together | Customer projection excludes unapproved claim; internal review includes candidate with state |
| Revoked/expired/mismatched artifact or grant | Direct access and export denied; no stale unsafe content |
| Corrected finding or retest | New revision; original date and before/after truth preserved; revoked content not served |
| Untrusted markup, credential pattern, unsafe links | Escaped or rejected; redaction review, no external fetch or token leak |
| Agency report and delegated viewer | Project scoped payload/export; no unrelated billing/tenant metadata |
| HTML and optional PDF/email | Same approved facts, visible limitations, usable layout, no secrets; missing capability explicitly disabled |

Trace AV-A07/A09/A10/A11/A13, AV-B04/B05/B07, AV-C04/C06/C08, AV-N02/N03/N06/N08/N10. Test fixture reports with known pass/fail, partial coverage, no issues, revoked assets and long content. Human reviewer checks evidence relevance and audience. Measure report generation/review time, error frequency, usefulness and operating costs; targets await measured baseline. Final report copy, template visuals, localization and legal terms separate later review. No renderer, PDF, email send, live report or product verification performed in this batch.
