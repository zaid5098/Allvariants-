# L04 — Stage-specific release checklist and evidence records
Draft internal checklist. Every item starts NOT VERIFIED. A checked document alone is not a passed test. Do not treat this file as approval to test, process data, contact leads or accept payment.

| Stage | Required evidence | Stop condition |
|---|---|---|
| Local controlled fixture | Synthetic data and isolated environment; P27/P28 tests; no external network by default | Live credentials, real personal data, uncontrolled destination |
| Public prospect discovery | Country/channel review, contact source/purpose/notice, suppression, public-check rules, site restrictions, network isolation proof | Unknown permission or market rules, invasive action, blocked request, sensitive evidence |
| External demo | Human verified claim and redaction, private grant expiry/revoke test, publication approval, contact/notice, truthful scope | Inconclusive defect portrayed as verified, unauthorized sharing, exposed secrets |
| Signed pilot | Entity and tax review, scoped proposal and signed MSA/SOW/authorization, applicable DPA/NDA and vendor review, verified payment, security tests | Invalid signature/authority, unpaid unapproved service, missing permission, unsupported commitment |
| Recurring monitoring | Entitlement, scope expiry, alert and restore tests, incident contacts, cancellation and data deletion process, measured support | Missing recovery or ongoing permission, unbounded cost, unverified payment/renewal |
| New market/feature | Reassess legal role/transfer/outreach, update documents and tests, approval | Unresolved obligations, rights, model terms or safety |

## Evidence record schemas (logical, not new MVP systems)
- Document: id, version, type, effective date, applicability, source, evidence links, status (draft/reviewed/approved/published/superseded), owner/reviewer and next review. Public URL only when published.
- Agreement: internal customer ref, signatory authority, external signature reference, version/hash, scope ref, signed at, effective/expiry, revocation, access restricted. Actual contracts outside repository.
- Consent/notice: purpose, subject/contact ref, applicable jurisdiction, notice version, affirmative action or other documented basis, date/source, withdrawal, suppression. Record only needed data; avoid default tracking.
- Data inventory: system, category, purpose, role, location, vendor, authorized recipients, retention schedule, deletion method, legal holds, proof and reviewer.
- Claim: text, page, scope, evidence, test date, owner, approval, expiry/recheck. Unsupported claims block publishing.
- Incident: noticed at UTC, affected scope, classification, applicable deadlines/clock source, owner, containment, notifications, decisions, follow-up. Confidential access.
- License: package/asset, version, source, SPDX or actual license, modifications, notices, distribution use, compatibility reviewer. Include fonts/images/AI-generated assets and third-party code. Check transitive dependencies and model weight licenses separately.
- Rights request: request id, requester verification, applicable role, deadline, systems checked, decision/exception, response and deletion/backup follow-up. Minimize sensitive content.

## Operational rule
Use simple secure manual registers at first; automate only recurring needs. Never store signed customer agreements, private prospect details, raw evidence, credentials, invoices or personal data in git/context ZIP. No new payment/signature integrations. Documenso external candidate is subject to vendor, signing-law and privacy review; PayPal candidate subject to CA and merchant eligibility. A customer portal checkbox is not an MSA/DPA or authorization substitute. No final legal policy, approved template or completed audit in V13.
