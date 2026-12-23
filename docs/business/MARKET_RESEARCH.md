# Allvariant — Market Research (B02)

**Version:** 1.0 | **Date:** 2026-12-22 | **Status:** researched working draft

Evidence IDs E01–E22 refer to the missing archive ledger listed in the context index. This is focused desk research, not a representative survey, a market-size estimate or validation of our price. No prospective client websites tested and no buyer interviews performed. The product supports diverse web properties, not only Shopify. The initial sales wedge remains a decision to test through useful outreach rather than months of research.

## 1. What category are we entering?

Allvariant sells managed web reliability and QA: scoped browser-based checks, verified findings, handoff to developers and ongoing maintenance of agreed test coverage. The economic job is to reduce repetitive checking and make failures actionable, without requiring buyers to configure and supervise another testing stack. Public pages supply the initial acquisition evidence; authorized staging or production journeys provide the deeper paid service. These modes are not interchangeable.

Three markets overlap: synthetic monitoring (scheduled production checks); regression QA (testing changes against expected behavior); and outsourced managed testing (someone owns the work). We begin with a small intersection, not all QA, observability, security or conversion optimization. Public marketing-page checks are a demonstration and qualification mechanism, not a substitute for testing authenticated workflows.

## 2. Competitor and substitute matrix

| Alternative | Observed commercial signal | Why a buyer might prefer it | Implication |
|---|---|---|---|
| Intex (E01–02) | From $1,500 setup and $600/mo for live monitoring | Broader agency engineering and established service | Our managed model has precedent; cannot claim managed setup as unique. |
| Tracefox (E03–04) | $29/$99/$249 monthly tiers; commerce tests and agency reports | Low price, easy storefront setup | Major threat to a Shopify-only wedge. Five stores alone do not justify a premium. |
| CartSentry (E05) | From $99/mo; fleet pricing around $20/store | Focused checkout monitoring | Avoid competing solely on Shopify cart checks. |
| Checkly (E06, E10–11) | Usage-based browser checks and named customers | Developer workflow integration, existing test reuse | Buyers with test ownership may be better served by this. |
| QA Wolf (E07–09) | $65 monthly entry platform; managed offering quoted | Broad test coverage, maintenance, failure investigation | Managed SaaS QA is competitive; a small fixed-scope engagement is our possible entry, not superior coverage claims. |
| TestSync Lab (E12) | $499 project audit; monthly from $449 | White-label testers, flexible labor | Agencies can buy human QA at similar or lower prices. |
| BugsQA / Codersarts (E13–14) | Hourly manual/automation; managed plans from $1,000 | Flexible exploratory and release testing | We need speed, continuity and a clear scope; no unlimited testing. |
| SiteQA (E22) | Agency audit platform and branded reporting | Scanner/report convenience | Personalized visual reports by themselves are not defensibility. |
| Internal developer / Playwright (E21) | Open developer tooling; engineering time remains a cost | Full control and direct debugging | Sell to teams with an ownership gap, not every technical team. |
| Do nothing / manual smoke checks | No new subscription | Low change volume or low perceived risk | Disqualify sites where the recurring job is not economically important. |

Published offerings provide price anchors only. Different frequencies, setup labor, coverage, support and billing mean there is no fair simple per-store comparison. We cannot infer vendor margins or actual customer counts. No products purchased or benchmarked in this research.

## 3. Existing purchasing evidence

Named software customers such as GUIDEcx, Scope3, Kizen and Frontegg describe adoption of managed automation or synthetic monitoring in vendor case studies (E08–E11). This supports demand among engineering teams, especially where changes are frequent or failures have customer consequences. Cases do not establish that a small unfunded SaaS will spend $499/month. TechCrunch's 2024 reporting on QA Wolf (E16) offers independent context that the category attracted capital; funding is not customer demand for our business.

BLS May 2025 median US QA wage is $104,300/year (E15). This indicates that hiring full-time specialists can be costly. It does not imply every buyer is considering a new hire or that our narrow scope replaces one. Buyers can use existing developers, cheap software or lower-cost contractors instead. Never promise the difference between a salary and our fee as savings.

## 4. Segment assessment

Ratings below are qualitative hypotheses, not measured scores. Choose cohorts to learn fast with the same underlying engine.

| Segment | Public evidence | Recurring need | Purchasing friction | Primary risk | Initial role |
|---|---|---|---|---|---|
| Web/software agencies with maintenance portfolios | High if portfolio links permitted | High when changes recur | Medium; owner/CTO reachable, end-client authority required | Cheap outsourced alternatives; account breadth | Priority cohort |
| B2B SaaS and AI web products with active releases | Medium; docs, public pages and entry routes | High if product workflows critical | Medium; access/security for real flows | Public audit may not reflect in-app reliability | Parallel cohort |
| Established commerce stores, Shopify or otherwise | High for public browsing | High where stores change frequently | Medium; operator and agency coordination | Cheap checkout apps, false cart assumptions | Parallel cohort |
| Lead-gen/service websites | High for navigation, visible form/booking UI | Variable | Low–medium | Low-value static sites; cannot prove form delivery publicly | Opportunistic |
| Enterprise / regulated applications | Low without authorization | High | High procurement and data exposure | Compliance and SLA expectations | Defer |
| Hobby projects / pre-revenue prototypes | High | Variable | Low | Little budget and churn | Exclude as paid target unless evidence says otherwise |

Agencies offer portfolio leverage; direct SaaS offers stronger alignment with technical learning and less reliance on a single commerce platform. Neither has been proven faster to close. A public SaaS page may be healthy while its private product is broken; sell a scoped authorized pilot rather than imply unseen coverage. A store with an active campaign may be suitable but traffic and spend estimates are not verified business facts.

## 5. Market entry hypotheses and practical validation

Use a small balanced initial sample (suggestion: 10 agencies, 10 SaaS/AI companies, 10 ecommerce businesses; adjust by permission and evidence). These are research candidates, not a commitment to send 30 emails or scan 30 domains. First identify business fit and source permissions. Then select a small number of high-fit accounts for a bounded audit if permitted. No ongoing unsolicited monitoring or state-changing actions. Record exclusions. Do not contact several client sites of an agency independently without evaluating channel conflict.

For each cohort record: eligible accounts, useful verified findings per authorized/eligible audit, minutes per approved demo, relevant replies, pilot purchases, labor and renewal. Compare denominators, not raw counts. Avoid interpreting small samples as statistically conclusive. One payment matters more than ten complimentary replies. An account with no verified problem can receive a limited truthful report only if useful, or be skipped.

Directory inputs: Shopify Partner Directory for commerce agencies; Clutch for broader agencies; YC company directory for startup discovery (E17–E20). Prefer company-owned portfolio, service pages, release notes, pricing and public business contact routes for confirmation. These sources do not automatically permit scraping. P06 and P27 must review access/retention/usage constraints. No paid data API required for initial manual qualification.

## 6. Strategic implications for engineering

The shared engine must handle generic web pages and configured browser journeys rather than encode Shopify as its only data model. Platform-specific adapters can improve discovery and test setup, but coverage needs a declared profile and authorization. SaaS workflows may require client-approved test accounts, fixtures and explicit expected states; not part of anonymous scans. Separate acquisition evidence from continuous monitoring; do not represent a one-time observation as historical uptime.

Prioritize evidence quality, repeatability, test upkeep and portable exports. A stronger competitor may already provide self-healing and triage; do not assume we must replicate every feature before selling. First prove that a bounded check yields a useful reproducible finding and that the offer can be delivered at a sustainable price. Provide scope/coverage information even when nothing breaks. Track costs for both successful and unsuccessful prospect audits.

## 7. Unknowns and decision gates

No verified segment-specific willingness to pay Allvariant, realized competitor prices, actual prospect conversion, retention or maintenance hours yet. No credible bottom-up TAM calculation necessary for the first five accounts; avoid fabricated market share or market size. For B05 calculate pilot and recurring contribution under actual manual labor, browser usage, fees and churn. B06 will define lawful outreach and trust requirements; P06–P11 specify discovery, audits, verification, scoring and demos. Keep pricing examples provisional. No provider commitment, scan or outreach authorized by this research.
