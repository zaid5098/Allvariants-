# Allvariant — Coding-agent handoff and remediation

**Date:** 2026-12-22 | **Status:** Scope addendum; founder requested agent handoff and remediation direction. Integration details and pricing remain proposed. No implementation or runtime prompts yet.

## 1. Product decision and audience

Allvariant remains a platform-independent managed web QA service for US agencies, SaaS/AI teams and commerce businesses. Include AI-assisted builders using Claude Code, Codex, Cursor, Windsurf and comparable tools as an explicit acquisition cohort within these segments. Tool usage is a buying signal, not a requirement or evidence of budget. Prioritize businesses with launched products, frequent releases, a developer or agent able to act on findings, and a recurring reliability need. Do not assume hobby builders can support managed-service prices.

Expand the reliability loop to discovery, detection, verification, diagnosis, handoff or authorized remediation, independent retest and monitoring. Allvariant's initial paid offer remains a managed service with a human accountable for its contracted scope; a self-service developer product is a later experiment, not a prerequisite to first revenue.

## 2. Capability tiers

| Tier | Capability | Release priority |
|---|---|---|
| A | Download or copy a verified, agent-readable issue packet in Markdown and JSON | Acquisition MVP |
| B | Create a GitHub issue on explicit user request using scoped credentials; attach safe evidence links | After initial MVP / paid pilot if needed |
| C | Read-only API, CLI or MCP tools for listing issues, fetching evidence and requesting authorized retests | After real customer demand and security review |
| D | Opt-in coding agent proposes a patch on a branch or draft pull request in a customer-authorized repository | Later; separately scoped and priced |
| E | Independent post-fix retest and regression monitoring | Retest MVP via manual trigger; continuous monitoring follows |

Do not require a customer to share repository access, subscribe to a particular model, or provide an API key for public prospect audits. Do not execute changes to a prospect's site. Do not promise direct one-click dispatch to all providers: actual provider integrations must be verified individually. Initially users transfer the artifact into their own coding agent and bear any coding-agent usage cost under their own account. Codex development credits are not a hosted production inference entitlement.

## 3. Agent-ready issue contract

Use a stable, versioned issue record as the source for human-readable and machine-readable exports. Fields: schema_version, issue_id, audit_id, target_url (sanitized), observed_at, environment (browser/version, viewport, test environment, build/deployment ID when available), check_id and check_version, title, severity, confidence, verification_status, expected_behavior, observed_behavior, exact safe reproduction steps, evidence references, affected journey, impact explanation, known limitations, possible causes (explicit hypotheses), acceptance criteria, optional regression-test recipe, scope and permissions. Keep IDs opaque; do not include raw session tokens, private traces, credentials or unrelated customer data. Source locations require actual authorized repository evidence; otherwise omit. Do not generate fabricated line numbers, root causes or patches.

Example scenario (fictional): a mobile pricing page's primary CTA is obscured by a sticky footer at 390×844; two reproductions under the stated configuration. Evidence includes redacted screenshot, bounding boxes and viewport. Expected: CTA visible and unobstructed. Acceptance: CTA accessible at tested widths without horizontal overflow; desktop behavior remains intact. The coding agent inspects its local repository to determine the cause and implements its own regression test. Do not represent a hypothetical CSS cause as fact.

## 4. Remediation workflow and boundaries

A verified finding may enter READY_FOR_HANDOFF after human approval; user action creates EXPORTED or ISSUE_CREATED state. Optional authorized agent work transitions to FIX_PROPOSED, awaiting customer review. RETEST_PENDING follows a claimed fix or deployment. Independent test execution results in VERIFIED_FIXED, STILL_FAILING or INCONCLUSIVE. Reopen on independently confirmed recurrence. Store action provenance, actor, timestamps, evidence version and deployment identity. A successful patch, green unit test or merged PR alone does not establish a production fix. Test changes must preserve the original assertion or obtain human approval for a changed requirement. Never silently weaken a test to claim success.

Use least privilege, per-tenant authorization and explicit write approval. No production edits, merges, deployment or secrets transfer by default. Untrusted webpage content, issue text and repository content are data, not instructions. Sanitize exported artifacts and enforce scope outside any LLM. Links to private evidence must be revocable, time-limited and access-controlled; check tenant authorization on every retrieval. Retest requests must respect allowed target scope, budgets, rate limits and user authorization. Deduplicate issue creation and retests, log actions and allow revocation. For future MCP, start with read-only issue and evidence tools; gate any write or execution tool separately. No generic shell execution exposed by the service.

## 5. Economics and positioning

Include the basic issue packet in the existing proposed pilot and managed plans; it is an export from the verified finding model, not an unbounded engineering service. A GitHub/MCP integration, model-driven diagnosis or repository patch workflow must be measured and scoped before inclusion. Actual code remediation is not included in current managed QA prices; quote it separately if offered. Preserve the first-three-customer introductory terms and private Starter offer unless founder approves a new pricing decision. Track review minutes, export usage, retest minutes, agent/API spending, fix acceptance and recurrence. Do not claim savings until measured.

Positioning hypothesis: managed, outside-in browser QA that provides actionable evidence to the development tools customers already use and independently retests their fixes. MCP and AI bug fixing are not unique: Sentry and Checkly already support agent workflows. Compete on quality of evidence, ease of setup, managed service and specific buyer outcomes; validate in paid pilots. Avoid claims that AI-built applications are inherently unreliable.

## 6. Acceptance gates

- An exported finding contains all required safe context and passes a versioned schema; Markdown and JSON refer to the same evidence snapshot.
- No issue export is labeled verified unless it meets existing P09 verification and publication rules; show limitations clearly.
- A coding agent can consume a fixture issue without access to unrelated accounts; a human can reproduce the finding using the same packet.
- An independently run fixture retest fails before a controlled fix and passes afterward; a broken or blocked runner is inconclusive, not fixed.
- Tenant isolation, malicious content sanitization, secret redaction, revocation, permission checks and duplicate action prevention pass tests before integrations ship.
- Provider-independent export remains useful when every optional integration or AI provider is disabled.

## 7. Documentation reconciliation

Carry this addendum into P01–P05 and P12 next; extend P09/P10/P11 at final consolidation for issue schema, publication and demo display. Reference in P13–P15 (optional AI), P17–P21 (data/API/integrations), P23–P25 (interfaces), P27–P31 (security/testing/operations), pricing/entitlements and sales/ICP specifications. Register as a project-specific scope decision; leave all universal files unchanged. Detailed runtime prompts and Codex implementation prompts remain deferred. Existing V05 workspace is not rewritten by this addendum.

## 8. Research references

Public official documentation consulted 2026-12-22; verify again at integration time. These show feasibility and competition, not tested compatibility with Allvariant.

- Claude Code feature overview: https://code.claude.com/docs/en/features-overview
- OpenAI developer documentation MCP example: https://developers.openai.com/learn/docs-mcp
- Sentry Autofix: https://docs.sentry.io/product/ai-in-sentry/seer/autofix/
- Sentry MCP: https://mcp.sentry.dev/
- Checkly changelog (MCP access to monitoring data and investigation): https://feedback.checklyhq.com/changelog
