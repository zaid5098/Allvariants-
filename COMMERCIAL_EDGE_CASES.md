# Allvariant — Commercial exceptions and safe handling (K06)

**Checkpoint 12 | 2026-12-22 | Proposed internal playbook and acceptance cases.** K02/K03/catalog unchanged. K04/K05 supersede automated payment assumptions. No automatic refunds, fees, subscription renewals or payment collection. The following are operator controls, not final contractual refund/cancellation policy. Obtain qualified advice and accepted terms; mandatory law and provider rules take precedence. Do not assume all service payments are protected or non-refundable.

## 1. Exception decision register

| Case | Immediate action | Resolution and guard |
|---|---|---|
| Quote expires or buyer changes scope | Do not issue old quote | Revise and reapprove; preserve original |
| Founding offer fourth buyer | Do not promise intro automatically | Standard/private approved quote or explicit future policy revision |
| Two operators assign last founding slot | Atomic guard, one succeeds | Release abandoned reservations only as K05; no exceeding 3 |
| Pilot credit requested twice | Reject duplicate | Check completed pilot, amount paid, approval, eligibility deadline and first invoice |
| Pending/held payment | Keep activation pending by default | Verify provider account later; do not accept screenshot as evidence |
| Partial payment | Record exact amount, show balance | No default partial activation; agree amendment or collect balance |
| Payment different currency | Quarantine mismatch | Reconcile with customer/provider; no guessed FX |
| Overpayment | Record excess separately | Manual refund or written future credit after review; no plan expansion |
| Duplicate receipt | Match provider reference/idempotency | No second allocation, term or credit |
| Buyer pays wrong invoice | Do not allocate on assumption | Verify identity/payment, controlled allocation or correction |
| Invoice wrong amount | Stop collection on erroneous invoice | Void/reissue or compliant correction, preserve history |
| Fees deducted from payout | Compare invoice to verified gross receipt | Net payout is not customer underpayment |
| Provider dashboard unavailable | No unverified activation | Record blocker, retry review, offer approved alternative if needed |
| Payout delayed | Track separately from gross receipt | Assess hold/dispute/cash risk, no false payment status |
| Refund requested | Review agreement, work delivered, reason and legal/provider deadlines | Founder-approved manual provider refund, ledger adjustment once, confirm actual status |
| Chargeback/reversal | Preserve records, freeze disputed allocation and assess work | Respond via provider by deadline; no retaliation, never guarantee outcome |
| Invoice overdue | Notify contact, check agreed terms | Stop new work at expiry unless explicit agreed grace; retain truthful history |
| Renewal paid early | Stage next period | Activate only at correct boundary; no overlapping terms |
| Renewal paid late | No retroactive monitoring | Agree revised dates and record coverage gap |
| Customer cancels midterm | Record notice and effective date | Follow agreed obligations/refund rules; stop future term, revoke scope immediately if requested |
| Upgrade midterm | Quote revision and capacity check | Default next period; midterm only with agreed calculation and activation approval |
| Downgrade below usage/configuration | Show affected coverage | Agree which jobs/users/properties to disable before effective date; preserve authorized history |
| Quota exhausted | Deny optional requests, show reset | Operator quote for approved expansion; no auto charge |
| Infra budget exhausted | Safe pause, record missed runs | Notify and reconcile; no target flooding or paid capacity without approval |
| Customer requests unlimited fixes | Clarify scope | Separate quote if supported; no unauthorized repo access |
| Consent revoked after payment | Stop affected testing now | Review commercial adjustment separately, no payment override |
| Agency loses downstream authority | Disable affected project and grants | Confirm authorization from appropriate party before resuming |
| Incorrect published finding | Withdraw/correct and notify | Document incident and any agreed remedy; no invented loss estimate |
| Allvariant unable to deliver | Mark unavailable/degraded | Agree revised delivery, extension or refund where appropriate; never fake success |
| Account closure | End jobs and credentials/grants | Agreed export/deletion and lawful retention; no automatic retention extension |

## 2. Adjustments and money examples

Every refund/credit/reversal has a unique reference, original invoice/transaction, currency, integer amount, reason, operator approval and timestamp. Keep commercial invoice credits distinct from usage compensations and bank settlements. Never combine an actual refund and a full service credit without approving both and checking double compensation. Cap cumulative confirmed refunds at captured eligible original funds net of prior refunds/reversals unless separately documented legal/financial exception. Refund to original payment method through provider when possible; do not send funds to unverified third-party accounts. Pending refunds are not completed refunds. Avoid promising FX parity or returned processing fees; verify current provider terms and actual amount. Do not log raw bank data or dispute documents publicly.

Illustrative examples (taxes omitted, no live invoice):

- Founding pilot $99 actually paid, qualifying Essential first period $399: approved credit $99 gives $300 first invoice. Next two recurring periods $399, fourth $499 if agreed; credit not repeated. Pilot payment + first invoice cash is $399, not $498. No automatic renewal or double-count of pilot as MRR. If no written credit or eligibility expired, no assumed credit.
- Standard Professional $799 paid; provider deducts fees before payout: invoice still fully paid if verified gross receipt is $799. Actual net may be less. Difference is provider expense/FX, not balance due by customer.
- $499 invoice, $200 confirmed received: outstanding $299, no service activation by default. If remaining $299 later arrives, confirm both distinct transactions and explicitly approve activation. No partial provisioning without revised terms.
- $249 private Starter billed, $260 received: record $249 applied and $11 excess; approve compliant correction/refund or future credit in writing. Never increase quotas merely due to excess funds.
- Agency $999 period, operator and buyer agree midterm upgrade: no default proration implementation. Calculate and disclose exact effective dates, added scope, remaining obligations, fee/tax adjustment and resulting invoice manually; create versioned agreement. No silent resetting of requested-run quota. Effective capacity at least prior consumption or stop new requested work until next period, no negative counters. Planned default changes at next renewal to avoid complexity.

## 3. Nonpayment, disputes and service continuation

Before suspension check agreement, applicable notice, payment/hold status, promised service and current authorization. A proposed grace period must be expressly recorded, capped by end date/budget and approved as an entitlement exception; it cannot extend consent. If none, period expiry prevents new scheduled/requested work. Existing permitted evidence access, export and retention follow agreement and security policy; avoid holding customer data hostage. Do not retroactively erase delivered coverage or change verified failures. Disputed invoice flags are independent from scope revocation; decide whether contract requires continuing already-paid service, pause only as permitted. On dispute, capture minimal invoice, agreement, communications, delivery timestamps and redacted proof of service, identify response deadline, submit via official provider interface. No unnecessary disclosure of customer secrets or other tenants' information. PayPal eligibility is conditional; service proof can help a claim but does not guarantee reimbursement. See E103/E104 and K05. If provider reverses a completed receipt, record event, recalculate exposure, review period state manually; no duplicate refund or auto-debt collection. Founder and accountant reconcile.

## 4. Account closure and data boundaries

Service end prevents dispatch and cancels outstanding jobs; revoke authorization tokens and browser sessions, invalidate demo/portal grants as applicable, remove scheduled notifications, rotate/revoke client test credentials via agreed process, deliver permitted final reports, document missed coverage and any outstanding commercial obligations. Data deletion and export depend on policy, contract, data rights and applicable law; preserve narrowly required accounting/dispute/legal hold records separately from screenshots/traces. Never retain raw customer credentials for financial evidence. Confirm backup deletion lag and avoid resurrecting access during restore. Agency subclient rights handled by actual authorization and contract, not blanket agency control. No promise of perpetual report access or deletion of legally required records. Audit trail retains minimal actor, action, timestamp and references under approved retention.

## 5. Customer communication patterns (draft, internal examples)

- Payment pending: "Thanks for the update. We will confirm receipt through our payment provider before activating the agreed service. We'll confirm your service dates once payment and onboarding are complete."
- Usage cap: "Your additional requested-run allowance has been reached. Your scheduled coverage remains separate, subject to safe operating limits. We can discuss an approved scope adjustment or wait for the next agreed period."
- Coverage interruption: "Monitoring for [scope] was interrupted during [interval]. Those checks were not completed; we cannot claim they passed. We're investigating and will confirm the agreed next steps."
- Renewal: "Your current service period ends on [date]. The proposed next period is [dates] at [agreed rate]. Here is the invoice reference. Please confirm any changes to scope before renewal."

These are templates, not messages sent. Use correct dates and actual status; do not promise completion time outside agreed support coverage. Final copy/terms after implementation and founder review.

## 6. Test cases and release gates

EX-01 concurrent/expired founding quotes and credit eligibility boundary; no double credits, correct rate transition after three periods, no auto charge. EX-02 duplicate transaction, invoice mismatch, partial, overpayment, net fee deduction, reversal and pending refund; audit and financial state consistent. EX-03 overlap/expired service periods, early/late payment and approved grace; no uncontracted execution or fabricated history. EX-04 downgrade, cancelled journey, depleted quotas and blocked provider; preserve historical scope and genuine coverage. EX-05 revocation during active paid run, stale worker after suspension, agency subclient access and restore; stop further unauthorized action, no data leak. EX-06 manual corrections require operator permission and reason, immutable original reference; no customer-driven status edits. EX-07 cancellation/export/deletion exercise with synthetic data; legal retention separated. EX-08 dispute drill: evidence sufficient for internal review, no raw secrets, actual provider terms checked, no live transaction required. EX-09 operator can handle first five accounts with minimal register and tasks, no external payment code; measure time before automating administrative workflows.

Before paid launch: settle actual business/payment eligibility, invoice/tax/contract terms, refund and notice policy, supported scope, operational safety, actual service quality and recovery. This document defines proposed behavior, not a completed compliance review.
