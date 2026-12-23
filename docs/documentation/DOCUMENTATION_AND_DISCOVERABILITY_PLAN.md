# L03 — Documentation, trust and discoverability plan
2026-12-23 | Information architecture and writing requirements only. No final landing page, brand style, copy, or SEO guarantee. Agency-grade contracts; SaaS-grade self-help; infrastructure-grade internal engineering. Finalize with founder against working product.

## 1. Public page families
| Family | Candidate paths (not final) | Content and release conditions |
|---|---|---|
| Homepage | / | Audience, managed reliability outcome, actual capabilities, evidence, how to request demo; no fabricated social proof |
| Services | /services, /pricing | Scope, pilot, plan limits, quote process and manual invoices; pricing disclosure consistent with catalog, no checkout |
| Use cases | /use-cases/agencies, /use-cases/saas, /use-cases/ecommerce, /use-cases/ai-built-apps | Real workflows, constraints and relevant findings; do not claim all platforms tested |
| Comparisons | /compare/[reviewed-competitor] | Matched scope, official dated pricing and features, limitations, neutral framing, no trademark confusion |
| Alternatives | /alternatives/[reviewed-competitor] | When managed service vs self-serve is appropriate; acknowledge where alternative is stronger |
| Product documentation | /docs | Verified features, concepts, configurations, evidence definitions and examples |
| Help center | /help | Actual onboarding, frequent questions and troubleshooting, feedback and updates |
| Trust | /security, /privacy, /subprocessors | Approved actual claims and appropriate public details only |
| About/contact | /about, /contact | Real operator identity and support; no fictitious staff or credentials |
| Research | /research, /changelog (later) | Reproducible findings, methods, limitations; model card only if trained/evaluated |

Launch only useful pages; no bulk competitor/alternative pages or thin AI-generated content. First acquisition need not rely on SEO. Start homepage/service/approved notices and relevant help; expand when actual customer questions and product evidence exist. Private demo and tenant portal must never enter public sitemap or be accessible without grant; robots/noindex not security controls. No real customer evidence, domains, signatures or testimonials in public examples without permission. Use fictional fixtures and label them.

## 2. Help center inventory
- Getting started: eligibility, what managed service is/is not, first demo, pilot, sign and pay, onboarding and cancellation.
- Properties and permission: authorization, ownership, agency delegation, scope expiry, adding/removing domains, test accounts, revocation.
- Testing: public vs authorized checks, coverage, schedule, devices, unsupported workflows, blocked tests and monitoring gaps.
- Findings: severity/confidence, reproduction, evidence, screenshots, false positives, correction/withdrawal, incidents and acknowledgement.
- Agent handoff: Markdown/JSON export, safely provide to preferred coding agent, fix locally, request retest, independent closure; no automated repo access in MVP.
- Portal: roles, invites, agency/project separation, authentication, account recovery, alerts, usage and plan limits.
- Commercial: prices, scope changes, pilot terms, founding periods, manual invoices, refunds, renewal and support hours; no automatic subscription claims.
- Privacy/security: what evidence contains, redaction, retention, access/deletion, provider use, incident contact, optional AI limits.
- Troubleshooting: site blocked, expired demo, missed run, permission denied, quota exhausted, flaky journey, retest inconclusive, disputed finding, lost invite, support escalation.
- Developer docs (future): API, SDK, CLI, MCP, webhooks and auth only after available; no placeholder endpoints advertised as live.

## 3. Authoring and verification protocol
Article metadata: id, title, audience, goal, product version, owner, status, source specs, verified evidence, last review, next review/trigger, related docs, public/private. Template: context; prerequisites and permissions; steps with tested UI labels; expected outcome; limitations and common errors; next step and support. Use plain precise language, meaningful headings, keyboard accessible navigation, text alternatives, examples and copyable code where relevant. Document failure paths, not just happy paths. Define terminology once; keep pricing and feature limits generated or checked against catalog. Use versioned links; no customer secrets in screenshots. Review all claims against code/tests and actual provider configuration, and legal statements with counsel. Founder reviews tone, visual design and copy separately after core works.

## 4. Discoverability research
E117 [Google Search Central AI optimization](https://developers.google.com/search/docs/fundamentals/ai-optimization-guide): prioritize helpful and original content, standard search fundamentals; no special AI text file required by Google. E118 [OpenAI crawler guidance](https://developers.openai.com/api/docs/bots): OAI-SearchBot search control independent from GPTBot training preference. Decide public crawl policy separately from training policy; verify current official guidance at publish. Ensure accessible crawlable public HTML, descriptive titles, canonical URLs, public sitemap, useful internal links, accurate structured data where applicable, and stable URL redirects. Authentication on private content. No guarantees of indexing, citation or recommendation. No fake reviews, mass AI spam, invented statistics, paid undisclosed endorsements or deceptive competitor comparisons.

## 5. Validation and maintenance
Before publishing: product owner confirms implemented feature; test reader completes task on approved release; security/privacy owner reviews screenshots, links and data; commercial/legal reviewer checks relevant terms; founder approves copy and visual treatment. Link check, accessible reading/keyboard tests, verified claims, correct versions. Measure task completion, support deflection, recurring questions, qualified demo requests and conversions from public pages, organic search impressions/clicks, referral traffic when measurable; note attribution limitations. Do not chase raw visitor counts or promise creator-reported outcomes. Compare page families with real buyer questions; retire stale content. Review after feature, price, policy or provider changes; schedule periodic review. No final customer documents are authored in this batch.
