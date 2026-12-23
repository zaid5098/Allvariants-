# L01 — Legal and commercial readiness framework
2026-12-23 | Requirements and review gates only; NOT agreement or policy language. No legal approval. Read K04–K06, P27–P31, F13 references and L02/L03. Founder owns business decisions, counsel owns jurisdiction advice, accountant owns tax advice, engineer owns observed behavior. For all documents record owner, applicability, version, status, source, evidence, approval, next review and triggers.

## 1. Inventory and priority
Gate A = before relevant external prospect collection/outreach or public demo; gate B = before paid agreement or authorized test; gate C = before recurring delivery; F = conditional/future. All gates also require relevant P27/P28 tests; commercial agreement cannot override technical policy. Internal controlled fixtures may proceed before publication.

| ID | Document / record | Gate | Required content / dependencies |
|---|---|---|---|
| L-01 | Business identity/contact register | A | Legal name, form, valid postal address, contact, tax identity as applicable; verify brand/domain rights |
| L-02 | Prospect privacy notice | A | Data sources, purposes, rights, retention, recipients, contact; actual outreach path |
| L-03 | Outreach compliance SOP | A | Recipient country/type, channel, lawful basis/permission, opt-out, suppression, sender identity, records |
| L-04 | Public-check policy and demo permission review | A | Scope, terms/robots review, safe bounds, redaction, revocation, no invasive checks |
| L-05 | Website/privacy policy | A before relevant collection | Actual cookie/storage and data map, disclosures, transfers, rights, version |
| L-06 | Cookie/storage notice and consent | A if applicable | Classify technology, consent or exception, withdrawal, proof, default no ad trackers |
| L-07 | Proposal / quotation | B | Verified findings, deliverables, price/currency, exclusions, validity, scope reference |
| L-08 | MSA | B | Parties, services, fees, confidentiality, IP, liabilities, disputes, termination, order hierarchy |
| L-09 | SOW / order form | B | Target list, journeys, frequency, limits, support, term, renewal, acceptance, dependencies, change control |
| L-10 | Testing authorization | B before interactive or protected testing | Authorized signatory, asset ownership/delegation, allowed actions/time, test accounts, limits, emergency stop |
| L-11 | NDA | B if needed | Mutual/unilateral as appropriate, exceptions, permitted recipients, term, compelled disclosure, deletion |
| L-12 | DPA and transfer addendum | B if applicable | Roles, instructions, categories, security, assistance, incidents, subprocessors, audit, return/delete, transfers |
| L-13 | Portal terms and acceptable use | B before portal access | Permitted use, roles, credentials, misuse, access, IP, suspension, changes, contract precedence |
| L-14 | Cancellation, refund and renewal terms | B | Manual billing, due dates, credits, notice periods, unpaid suspension, refunds, mandatory rights |
| L-15 | Security overview / trust sheet | B | Actual implemented controls, scope, testing date, limits, no unearned certification |
| L-16 | Subprocessor and vendor register | B | Roles, locations, purpose, contracts, transfers, retention, incident terms and notice process |
| L-17 | Data retention/deletion schedule | A/B | Each class, purpose, deletion process, backup expiry, legal holds and proof |
| L-18 | Rights request SOP | A/B | Identity proportionate to risk, intake, role routing, deadlines, export/delete exceptions |
| L-19 | Incident/breach notification SOP | B | Classification, clocks, regulator/customer contacts, evidence, notification decisions |
| L-20 | Invoice/receipt and tax records | B | Business identity, currency, scope, taxes, transaction ref, reconciliation, export proof |
| L-21 | Support and service commitments | C (pilot window agreed B) | Coverage, hours/timezone, acknowledgement vs resolution, exceptions, measured targets |
| L-22 | Customer offboarding checklist | B/C | Revoke access and jobs, settle invoices, export/delete, legal holds, confirm completion |
| L-23 | IP/OSS/assets register | A for published assets; B for product | License, provenance, copyright notices, attribution, obligations, approvals |
| L-24 | AI use and training policy | B if enabled | Provider use/retention, human review, limitations, no customer training by default |
| L-25 | Accessibility statement | F or applicable gate | Tested scope, limitations, contact; no compliance claim without evidence |
| L-26 | Vulnerability disclosure process | B/C | Contact, safe reporting, intake; public scope and authorization if published |
| L-27 | Public status/uptime/SLA | C/F | Measured performance and contractual commitment if agreed; no invented availability |
| L-28 | Trademark and brand clearance | A before public brand launch | Relevant jurisdiction/classes, names, domain, qualified review |
| L-29 | Copyright complaint / DMCA process | F if applicable | Assess hosting activities and jurisdiction; lawyer determines safe-harbor strategy |
| L-30 | Children/sensitive-data assessment | B or earlier if risk | Adult B2B intended, avoid child accounts, assess target data, stop/redact unexpected material |

## 2. Review from real implementation
For each policy build a claim-to-evidence table: claim ID, text proposal, code/config/test or vendor contract reference, scope/environment, owner, verification date, limitations and reviewer. Never turn design requirements into assertions. A change in provider, data class, region, model use, retention, feature scope or agreement triggers review. Block publication on unsupported claims and missing contact details. Store signed version, hash, timestamps and acceptance/signer evidence; reaccept material changes where required. A privacy notice is not itself blanket consent; separate contractual assent from optional marketing and tracker permissions.

## 3. Data map and security evidence
Inventory prospect business and named contacts, URLs, public screenshots, audit traces, authenticated customer test accounts, incident records, portal identity, invoices and payment references, agreements, security logs, backups, support messages, optional model inputs and exports. For each: source, purpose, role, lawful basis where relevant, subject, sensitivity, recipient, region, access, retention and deletion, security evidence and legal hold. Avoid real customer payment details, production secrets, sensitive screenshots or personal data wherever possible. Use synthetic test accounts. Do not send traces or credentials to agents. Separate tenant, agency and end-client grants. No training on customer data by default; independent rights review required for research reuse. Raw evidence retention follows approved K03 scopes subject to legal/contract exceptions; do not confuse analytics retention with screenshots. Accounting and legal records have separately reviewed retention. No fixed statutory retention promises before review.

## 4. Agreement and authorization workflow
Founder validates entity and signatory, customer needs and domain rights. Proposal references reviewed scope, no invented losses. Counsel-reviewed MSA + SOW + conditional DPA/NDA + written authorization. Documenso candidate for external signing; no internal signing build. Evaluate provider's security, access, contract, location, export/audit trail, cost and legal signature validity. Save signed copies securely outside git, including versions, audit trail and access rights. Send external PayPal Business invoice only after appropriate agreement and tax readiness. Verify receipt from trusted provider; operator activates only if permission and service scope also valid. Payment alone does not authorize a scan. Revocation overrides service and billing. Change scope by versioned written approval; no auto-expansion.

Authorization form requirements: legal parties and authorized person, property owner and agency delegation, exact hosts/routes/accounts, third-party exclusions, approved techniques and interactions, test data and environments, start/end and rate/concurrency budgets, forbidden operations (real transactions, unsafe scans, writes unless explicitly scoped and safe), contact and emergency stop, evidence/data permissions and retention, withdrawal and reapproval triggers. Fail closed on missing/expired/revoked permission. A publicly accessible URL is not blanket authorization. Public observation must be low-impact, reviewed and compliant with applicable rights and site restrictions; no bypass.

## 5. Incident, rights and cancellation execution
Document how to identify applicable notification clocks at intake, record awareness time, contact counsel and customer, contain, preserve minimally necessary evidence, assess affected subjects and jurisdictions, notify as required, and conduct follow-up. Separate product uptime incidents from reportable security breaches. For rights requests authenticate proportionately, route controller/processor requests correctly, search all systems including vendors, apply lawful exceptions, record completion and backup expiry. For cancellation acknowledge request, confirm end date and money disposition, stop authorized jobs, revoke tokens, provide permitted exports and track retention/deletion. Never require unnecessary steps or hidden fees.

## 6. Release gates
A: identity, contact/notice, lawful prospect workflow, suppression and safe external-check policy reviewed; relevant execution tests pass. B: verified provider setup, tax review, signed scope and permission, data map and applicable DPA/transfer review, tested security/privacy operations, reviewed documents and incident contacts. C: restore/recovery and monitoring evidence, measured support capacity, retention/deletion and renewal workflow. F: self-serve terms, checkout consumer rights, expanded regions, AI Act classification, research data rights and public API terms only when relevant. Legal and accounting approval still pending; this is not a launch clearance.
