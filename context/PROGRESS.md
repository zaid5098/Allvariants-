# Allvariant — Progress and Milestone Register

**Version:** 1.21 | **Stage:** I11 fixture monitoring

## Current status

## I11 fixture monitoring

**ACCEPTED · FIXTURE LOCAL** · `i11/fixture-reliability` from merged `7da6a13` (PR #12). D085–D087. I12 awaits separate authorization.

- AV-C01/C02/C05/N05. `apps/operator/schedule.ts` and `monitor.ts` bind an immutable term to one project and daily desktop assertion. Expected local slots survive restarts. Due jobs reserve internal units in the same SQLite transaction. Claims serialize across processes. Fences and a random holder protect terminal writes. A retry retains its occurrence, charges another internal attempt and cannot increase the zero requested-run allowance.
- AV-C03/C04/C08. The existing evidence parser and confirmation engine separate denied, partial, pass and candidate observations. Review checks compatible repeat evidence and digests. A later pass requires explicit resolution review. The local outbox retains failed and uncertain deliveries. Frozen weekly counts include gaps. A read-only probe distinguishes stale ticks, lost workers, failing circuits and delivery backlog from database liveness.
- `apps/operator/maintenance.ts` uses I07 purge and I09 observed time. A disposable drill backs up the operator, evidence, usage and monitoring stores, checks copies against SHA-256 manifests, freezes pending actions, removes publication authority and preserves interrupted usage. No old copy becomes an active ledger. I06 unknown and same-boot work stays interlocked on the original host.
- `tests/integration/monitor.test.ts` covers DST, leap month, outage, clock rollback, stale result, revocation, exhausted budget, incident recurrence, corrupt evidence, sink failures and retention. A verbose targeted run measured 125 ms for 31 simulated daily slots with duplicate ticks (30 valid, one blocked 429, zero paid spend). Disposable restores took 68 ms with simulated seven-day expiry and 49 ms with a 5,000 ms post-snapshot revocation gap. These measurements exclude real provider recovery and browser latency.
- `package.json` and `scripts/verify-monitor.mjs` exercise four Node processes on one temporary ledger, abrupt winner exit, rejected stale completion, bounded retry and terminal pause. No added packages. No paid activity, external execution, real notifications or deployment.

### I11 final review

- Final `pnpm verify:i11` exited 0 with 115 TypeScript and 13 Python tests, the execution-disabled smoke and the four-process race. This run included the integration and security suites. The unchanged I10 offline QEMU path reused the successful three-guest run below.
- D087 records the regression fixes for retained corroboration, recurrence history and queued alert suppression. The restore drill rejected a pre-restore worker ticket and fresh claims with permissive fixture authority against the stopped copy.
- GitHub fixture verification is manual. The review used local checks to preserve the cost boundary.

### I11 verification

- `HOME=/tmp pnpm install --frozen-lockfile` exited 0 with the pinned versions. The default home store was unavailable. No manifest dependencies or lockfile changed.
- `pnpm verify:i11` exited 0 with source scan, lint and import boundaries, format, typecheck, build, 114 TypeScript and 13 Python tests, execution-disabled smoke and the four-process race with independent read-only readiness checks. Separate `pnpm test:integration` (55) and `pnpm test:security` (59 TypeScript and 13 Python) also exited 0. These are subsets of the full run. `git diff --check` exited 0.
- Earlier failures corrected during the work included a purge assertion expecting an empty read where I04 rejects missing artifacts, a scanner match on a synthetic diagnostic field and malformed multiline query quoting. No scanner or security policy changed.
- Browser execution stays outside I11's queue. The separate `node --env-file=db/seeds/runner.env scripts/verify-operator.mjs --closeout` exited 0. Two offline QEMU captures returned HTTP 404 for NAV-02 and a fresh fixed build returned HTTP 200. Closeout resolved that assertion. Digest `971ad66c1fa2b547df0882738eabec15a19149f911e85ecaf23eaa97895541a3`. The existing ledger settled 668,271 host ms with zero reserved. No hosted, provider or customer tests were run.

## I10 fixture retest and closeout

**LOCAL FINAL REVIEW PASSED** · Branch `i10/fixture-closeout` from merged `c4a232d` (PR #11). D084 covers AV-B05/B07/B08 and T-B03 with P09/P12/P26/P27/P28 and the remediation handoff.

- Explicit corroboration stays on the original audit for I04 confirmation. A retest after approval is a new audit bound to the original assertion, approval digest, scope and fixed fixture build. All captures use the same existing hard reservation and isolation controls. A pending job and conflicting replay cannot change the approved source or start an alternate repeat.
- The comparison preserves unresolved, resolved, reopened and inconclusive results, including the original evidence hashes and separate retest lineage. Closeout lists agreed and observed coverage, limits and next steps. The exact approved closeout revokes pilot execution and viewing and drops the local credential reference. Operator export revalidates source approval and evidence. Real credential rotation, end-user delivery and scheduled deletion remain gated.
- The first live comparison showed that the two fresh baseline guest archives had different hashes. Their policy digest matched. The guest archive now normalizes timestamps, device and inode metadata, and member ordering so compatible captures can use the same runtime fingerprint. A later run reached guest preflight success but failed the host evidence check when concurrent HTTP handlers interleaved serial markers. The guest now writes each marker atomically, with the same host verification requirements.
- The integration regression exercises incompatible captures and timeout, before/after/reopened assertions, wrong scope and source, idempotent replay, budget exhaustion, stale closeout approval, source revocation and observed expiry while a retest is running. The retest and I09 pilot integration files passed all five cases. The operator UI uses the existing authenticated workspace. Browser layout and assistive-technology checks for the new controls were not performed.

- Final `pnpm verify:i10` exited 0 on `e6429cc`. Source scan, lint and boundaries, format, typecheck, build, 100 TypeScript tests, 13 Python security tests, and the disabled-runner smoke all passed. The same command completed three fresh offline guests. Audit `6882adb0-7a6c-413e-94cd-e26639ff84f6` and its independent corroboration observed HTTP 404. Retest `8336c371-fc37-4e89-8e75-f9363875f5fe` observed HTTP 200 with a matching runtime fingerprint and resolved the single reviewed assertion.
- Both closeout formats matched digest `fcdd9e02e137b0913ff44f4e4483954025ed169601a09667569b68bf7ea618b6` and contained the original and retest evidence lineage. The verifier rejected a stale approval digest and denied new execution and viewer access after close. The three accepted runs settled 429,982 host ms and left zero open reservations or temporary guests. I11 was unstarted at I10 review.

### I10 final review

- D085 records the review of environment fingerprints, atomic serial records, verified lineage, scope, expiry, cancellation, and closeout. Added coverage that a manually cancelled fixed-build retest yields an inconclusive closeout entry with no evidence. The final local suite passed 101 TypeScript and 13 Python tests. Reused the successful three-guest run because the final changes affect tests and documentation only.

## I09 fixture pilot

**LOCAL FINAL REVIEW PASSED · PAID PILOT GATED** · Branch `i09/fixture-pilot` from merged `6bfce62` (PR #10). D082 covers AV-B01–B04/B06, P12/P17/P18/P27, K02–K06 and L01/L02/L04.

- The operator workspace records synthetic quote and agreement references, an invoice due date, bounded receipt amounts and independently expiring testing authorization. Payment, scope and explicit activation are separate. Pilot state and journal are scoped to tenant, project and property. The seven-day fixture clock starts on activation. The only permitted recipe is the fixed offline guest GET journey. Credential references fail closed without an approved fixture reference check.
- Pilot dispatch atomically reserves its one internal verification alongside the operator job. Existing I02 safeguards and host time limits apply. Scope is checked before dispatch, while running and before retaining successful evidence. The customer-view contract has no HTTP endpoint and requires an injected scoped verifier, active pilot and the exact current approved I05 report from the pilot run. Reports reuse the existing safe HTML renderer.
- Final `pnpm verify` exited 0 with 97 TypeScript and 12 Python tests, source scan, lint, module boundaries, format, typecheck, build and disabled-runner smoke. I09 regressions cover partial and overdue invoices, separation of payment and permission, malformed inputs and missing credentials, cross-scope denial, quota and job replay, generic repeat denial, expiry, and revocation during dispatch and before a queued worker can start.
- The live QEMU stage, `node --env-file=db/seeds/runner.env scripts/verify-operator.mjs --pilot`, exited 0. Audit `2aef950b-2dd4-4c86-9e04-d2dad400b4e9` recorded 208,005 settled host ms against 710,000 reserved and 1,148 retained evidence bytes. The usage ledger showed no open reservations and no temporary QEMU guest directory remained. The operator entered one synthetic effort minute. Coverage was four passed, one blocked, one inconclusive, three skipped or inapplicable and three unconfirmed signals. Zero findings were confirmed. The authorized fixture viewer saw the reviewed report. Anonymous access, extra pilot dispatch and access after revocation were denied.
- Shared Chrome at 1200 CSS px verified keyboard submission of the labeled quote form and disabled activation without payment and authorization. Page content fit the viewport. Narrow viewport, full keyboard workflow and assistive-technology checks remain open.
- The recorded trial measurements apply to the fixture only. No real customer identity, legal document, payment processor, secret provider, external site, outreach or hosted publication was exercised. I10 closeout and independent retest, I11 scheduled operations and I12 recurring portal controls remain gated.

### I09 final review

- [PR #11](https://github.com/zaid5098/Allvariants-/pull/11) and D083 record the review against AV-B01–B04/B06. Code commit `2940c60` binds receipts to an immutable invoice, keeps observed expiry durable through reopen, gates terminal evidence writes and private views on current scope, and denies generic repeats through the standalone evidence path.
- Regressions cover mismatched invoices, duplicate references across invoices, conflicting amounts, activation replay without extension, scope and project boundaries, clock rollback after observed expiry, quota and job replay, queued revocation, and a stale success after running revocation. The local stage passed with 97 TypeScript and 12 Python tests plus scan, lint, format, typecheck, build and disabled-runner smoke.
- Final `pnpm verify:i09` exited 0. The live verifier submitted duplicate receipts concurrently, rejected a mismatched invoice, required independent scope after full payment, and denied anonymous and revoked access. Audit `ffac1977-e91f-4f61-a72e-abebbef538d2` settled 152,637 host ms against 710,000 reserved, retained 1,148 evidence bytes and left zero open reservations or guest processes. The approved report recorded four passes, one blocked, one inconclusive, three skipped, three unconfirmed signals and zero confirmed findings. GitHub reported no required checks, and the manual hosted workflow was not dispatched.
- Earlier browser evidence covers quote submission and activation guards at 1200 CSS px. Narrow viewport, full keyboard workflow and assistive technology remain open. No hosted or provider workflow was exercised. I10 closeout and independent retest require a separate start.

## I08 fixture acquisition rehearsal

**LOCAL FINAL REVIEW PASSED · HOSTED R2 BLOCKED** · Branch `i08/fixture-acquisition` from merged `223b277` (PR #9). D080 covers AV-A12/A13/N10 and the P06–P11, B06, P22/P23, P27/P28 and P31/P32 fixture gates.

- The operator workspace records reviewed manual synthetic sources, scoped rehearsal cases, exact report refs, an honest abstention, versioned outreach rehearsal and immediate fixture-host opt-out. A prospect source never authorizes target execution. The rehearsal uses no network target or send channel and records a rehearsal event only. Existing fixed QEMU fixture execution uses the unchanged I02 budget and isolation path.
- Recipient rehearsal renders redacted HTML from I05 through an in-process I07 exchange. The adapter revokes its grant before the HTML response and checks eligibility again before delivery. Report revocation, expiry, withdrawn sources, suppression and revoked cases deny fresh preview and draft access. Existing material already viewed cannot be recalled.
- Shared Chrome at 1200 CSS px exercised keyboard sign-in, sample import, source review and abstention in a disposable fixture workspace. No horizontal page overflow was observed. Full responsive, screen-reader, and corrected focus restoration checks remain unverified.

- `pnpm verify` exited 0 with 95 TypeScript and 12 Python tests, including the existing security regressions. The final targeted acquisition test and Biome check also passed. The live second stage of `pnpm verify:i08` exited 0. Offline QEMU captures took 186,546 and 143,731 host ms, with 330,146 ms settled and zero outstanding reservations. One fixture finding was independently corroborated and approved under digest `0d1328dfe279f029e73646ce975b2577c12cb47c22a0bd44dae5722eaa18b894`. The authenticated workflow exercised preview, manual rehearsal, revocation, abstention and opt-out. Delivery credentials never reached the browser. The offline suite additionally tested withdrawal, tenant separation, deduplication, invalid inputs and candidate-only abstention.

### I08 final review

- PR #10 and D081 record the exact-template-version gate. The final `pnpm verify` passed with 95 TypeScript and 12 Python tests, including the regression that denies a stale template across draft, preview and rehearsal. Prior two-capture QEMU and authenticated rehearsal evidence remains applicable. No repeat live capture or hosted CI was needed. GitHub reported no required checks.
- Reviewed scoped source provenance, current confirmed evidence, no-send routing, private preview grant revocation and alias/withdrawal suppression. External recipient authorization, full accessibility coverage and the hosted R2 gates remain outstanding. I09 fixture-local work is ready for separate authorization. Paid activation remains blocked on its own gates.

## I07 local private delivery contracts

**LOCAL FINAL REVIEW PASSED · HOSTED R2 BLOCKED** · Branch `i07/local-private-contracts` from merged `338043d`. P11/P25, P16–P21 and P27–P32 govern AV-A10/N01/N02/N05/N08. See D071, D077 and D078.

- The in-process SQLite adapter binds single-use digest-only grants and short sessions to current exact I05 approval, fixture scope and retention. Shared views reuse the existing safe HTML projection and revalidate evidence and grant state. The scoped operator verifier and independent sharing switch gate delivery, and a minimal structured journal records issuance, exchange and revocation. No listener, recipient UI, operator publication button, artifact endpoint or export endpoint was added.
- Local lifecycle checks cover stale and revoked grants, report revocation or missing evidence, credential expiry, scoped row purge and fresh-instance restore denial. The maintenance contract was exercised only on disposable fixture databases. Source and report row deletion does not establish privacy erasure from SQLite files or backups. A hosted scheduler and backup aging/tombstone reconciliation are still required.
- Final `pnpm verify:i07` exited 0 with 92 TypeScript and 12 Python tests, plus source scan, lint, module boundaries, format, typecheck, build and the disabled-runner smoke. The three I07 security tests exercised exact renderer parity, unauthorized founder/operator inputs, cross-snapshot and cross-tenant denial, expiry, kill switch, revocation, no dispatch tables on read, credential-free logs, retention and SQLite backup restoration into a new instance. The live QEMU path was outside this contract change and was not rerun.
- Local renderer and SQLite integration parity were exercised. Hosted adapter parity, provider identity/MFA, protected key storage, private transport, network isolation across destinations and redirects, runtime resource/budget enforcement, backup/rollback and commercial terms have no new provider evidence. Screenshot redaction, named-recipient sharing, private assets and external publication remain gated. Existing QEMU fixture isolation and D077 authority are preserved. I08 remains unstarted.

### I07 final review

- PR #9 and D079 record the final review. The supported restore procedure retires old adapters, closes their database and opens a fresh epoch. Expiry uses an observed time high-water mark. Credentials with less than one second remaining cannot be redeemed.
- `pnpm verify:i07` exited 0 with 94 TypeScript and 12 Python tests. Regressions covered competing in-process redemption calls, transaction rollback if the audit write fails, clock rollback, retired adapters and fresh-epoch backup restore. GitHub reported no required checks. Hosted concurrency, live provider isolation, identity, redaction, restore and scheduled retention remain unverified. I08 remains unstarted.

## P33 local founder read view

**FINAL REVIEW PASSED** · Branch `p33/founder-read-view` from merged main `c584e51`. P22/P27/P28/P31/P32/P33 govern the local fixture slice. D076 defines the bootstrap and role boundary. No additional dependency is needed.

- The founder mode of the I06 shell exposes overview, scoping and filtering of fixture jobs, UTC host allowance, cost policy, local status and the recent access journal. Counts come from source ledgers. Missing datasets show unavailable. Business metrics without an authoritative source stay deferred. Historical approval counts are distinct from report availability.
- A separate founder key and cookie guard the loopback view. There is no operator service in this mode. The server owns fixture scope. It limits output to aggregate intake and report counts, job metadata and allowlisted diagnostics, meter totals and minimal access events. SQLite opens existing source ledgers read-only. The dedicated founder journal is private and additive. Rollback leaves it unused.
- `pnpm verify` exited 0 with 89 TypeScript and 12 Python tests, lint, formatting, module boundaries, typecheck, build, source scan and disabled-runner smoke. Founder HTTP regression covered direct and wrong-role denial, origin policy, expiry and logout, cross-scope redaction, non-mutating routes and access outcomes. A production-entrypoint local HTTP smoke verified the private key-file mode, shutdown cleanup, all four rendered navigation targets and the existing meter's allowance.
- Interactive browser verification was blocked by browser policy after the initial connection failure. Desktop and mobile rendering, keyboard and assistive-technology behavior remain unverified. The shared QEMU execution path was unchanged and the live fixture suite was not repeated for this read-only slice. Hosted administration and sensitive writes require separate authorization and their owning milestones.

### P33 final review

- Reviewed P33 and D076 for founder authorization, session isolation, tenant scoping, redaction, fixture metrics, read-only routing and operator separation. D077 moved founder mode to a distinct loopback host and added a history reauthorization safeguard. Seeded checks confirmed settled and reserved UTC-day totals and the surviving allowance. The full P33 roadmap remains governed by P31/P33 and the owning milestones.
- Final `pnpm verify` passed with 89 TypeScript tests and 12 Python tests. The founder HTTP regression also passed independently. It checked session expiry and logout, operator-cookie denial, scoped results, unavailable and seeded meter states, and operator route denial. No live QEMU verification was required for the read-only changes.
- Reviewed rendered semantics and shared responsive CSS, including the skip link, active navigation, wrapping and the single-column breakpoint. The earlier interactive browser-policy denial remains the browser verification limitation. Runtime viewport, keyboard, assistive technology and history restoration remain unverified.
- [PR #8](https://github.com/zaid5098/Allvariants-/pull/8) reported no required checks. I07 is ready for separately authorized local contract work. Hosted administration retains its identity and owning-service gates.

## I06 fixture operator workspace

**VERIFIED_AWAITING_REVIEW** · Branch `i06/operator-workspace` starts at merged `88df150`. P22/P23/P25, P02/P03, P27/P28 and P31/P32 govern AV-A01/A07/A09/N06/N09. D074 records the application and recovery boundaries.

- The workspace persists canonical synthetic prospect groups and source withdrawal. It dispatches the owned fixture through the I02 supervisor only and reads actual budget usage. Stable request keys prevent duplicate runs. Cancellation requests and terminal outcomes are separate.
- Evidence review uses I04 for scoped assertions, attempt integrity, expiry, independent repeat and review sequence. Draft and approval bind the I05 projection and separate export permission. HTML, Markdown and JSON use the same approved snapshot. The local export audit stores identifiers and time without payloads.
- Browser smoke at 1180 CSS px exercised keyboard sign-in and sample import, the skip link, persisted refresh, real empty states and visibly disabled execution and release controls. The sanitized synthetic UI screenshot is saved as `/workspace/shared/i06-fixture-workspace.jpg`. A full screen-reader and narrow-device matrix remains unverified.
- The existing I02/CLI tables continue to work. I06 adds a local operator database. Rollback can leave the additive tables idle. A hard crash can leave an active dispatch interlock requiring verified cleanup. Hosted operations, screenshot evidence and publication remain gated.

### I06 verification

- `pnpm verify` exited 0 with 87 TypeScript and 12 Python tests, source scan, lint, module boundaries, format, typecheck, build and the execution-disabled smoke. Operator regressions cover scope, request replay, concurrent dispatch, cancellation, quota denial, logout during an in-flight request, withdrawal, independent confirmation, exact approval and revocation. The executable also passed a private key-file mode and graceful cleanup smoke.
- The first live HTTP verification captured the initial audit in 200,394 host ms. The independent repeat returned `containment-failed` after 318,635 host ms. The retained serial milestone was browser startup after before-controls and before the live gate. The workspace published no claim or approved snapshot from that trial. The failed attempt remained charged. The workspace now carries the runner's allowlisted diagnostic for failed jobs.
- The quiet rerun of the `pnpm verify:i06` steps exited 0. The initial capture took 186,622 host ms and its independent repeat took 151,986 host ms. Both passed the existing I02 gates. The verifier denied premature confirmation, then used a controlled operator decision on a throwaway fixture database to approve one independently corroborated navigation issue. The three output formats matched approved digest `7fccfdfe699131350e1bb17864f5c71f08ff8b1a2216a84f7431d850d8ee4c1c`. Revocation denied HTML, Markdown and JSON. Coverage was four passes, one blocked, one inconclusive, three skipped or inapplicable, one observation and one other unconfirmed signal. No pending budget reservations or temporary guest directories remained.
- I07 can start local contracts after I06 review and separate authorization. Hosted identity, grant and retention controls, actual runtime isolation and cost verification remain release gates. D062/P33 can be reviewed separately for a founder-only read slice in the existing shell. Hosted administration depends on I07.


### I06 final review

- Reviewed the local operator workflow against P02/P03/P22/P23/P25, the applicable P27/P28 gates and D074. Rechecked local authorization, scoped records and evidence, dispatch idempotency, cancellations, usage limits, review, exact report approval, export permissions and revocation. D075 records reboot recovery and sanitized startup diagnostics. The recovery regression simulates boot transitions. A physical reboot and same-boot orphan cleanup drill remain unverified. An unfinished evidence attempt remains in history.
- The offline phase of `pnpm verify:i06` passed with 88 TypeScript and 12 Python tests, lint, format, boundaries, typecheck, build and the execution-disabled fixture smoke. The recovery test checks same-boot lockout, unknown and legacy identity lockout, new-boot closure and replay protection.
- Chrome confirmed keyboard skip to the single main landmark and no horizontal overflow at 1180 CSS pixels on the sign-in view. Prior authenticated keyboard and desktop fixture evidence remains applicable. The reviewed CSS stacks columns at 48rem and wraps long evidence text. Enabled control borders were raised from 1.67–1.81:1 to 4.24–4.59:1 against the two default surfaces. Focus indicators measured at least 5.69:1. Targeted Biome verification passed for this CSS-only correction. Authenticated narrow viewport, zoom, full contrast and assistive-technology checks remain open. Hosted roles, private sharing and production controls remain outside I06.
- [PR #7](https://github.com/zaid5098/Allvariants-/pull/7) reports mergeable with no required checks reported. GitHub restricted the branch-protection API. Hosted CI was not dispatched.

- Final `pnpm verify:i06` exited 0 on review code. The initial capture and independent repeat took 195,023 and 225,209 host ms. The live verifier denied premature confirmation, approved one controlled fixture issue, verified HTML/Markdown/JSON consistency for digest `6fd2d51c1804f07e5683f050af0bd49f5d8c5cc6cd5cace120f9a015c1ec9905`, and verified revocation. The slower repeat passed unchanged containment gates. Previous startup failures remain recorded and their root cause remains unknown.

## I05 local reporting

**VERIFIED_AWAITING_REVIEW** · Branch `i05/local-reports` starts at merged `dc3a4c3`. Reviewed P11/P25/P26, agent handoff, P13/P15, P27/P28 and P31/P32 with D071. D072 governs AV-A09/A11/A13/A14 and T-A05/T-A06/T-A08.

- `apps/runner/report.ts`, `packages/contracts/report.ts`, `packages/persistence/report.ts` and `packages/reports/render.ts` provide draft, exact approval, audit-scoped immutable snapshot and revocation. HTML, Markdown and JSON use one strict projection and carry the same digest, reviewed source revision and evidence refs. No render opens a browser or contacts a target.
- Verified navigation and image claims include recorded response behavior, expected behavior, sampled environment, bounded reproduction and retest criteria. Candidate claims stay out of the issue list. Distinguish blocked, inconclusive, skipped, observations and unresolved signals. No screenshot, raw trace, executable markup, unsafe links, assumed root cause or financial claim.
- Adversarial review found that a changed evidence-review state could leave the displayed claim set unchanged. Source revision now binds the review journal independently of the visible text. Tests exercise that case, durable reopening, format consistency, healthy and blocked coverage, cross-scope access, canary omission, corruption, stale approvals, expiry and revocation.
- SQLite adds snapshot and revocation tables alongside private evidence. No provider or dependency change. Previously saved static copies cannot be revoked. Rollback to `dc3a4c3` leaves the local tables unused. D071 requirements remain in force for screenshots, purge, hosted identity and publication.

### I05 verification

- `pnpm verify:i05` completed successfully. It ran scan, lint, boundaries, format, typecheck, build, the disabled-runner smoke, 83 TypeScript and 12 Python tests. Tests include a disk reopen and equivalent confirmed-issue HTML/Markdown/JSON from controlled test data plus healthy and denied fixtures with zero issues.
- Live audit `91052db7-acda-4eb2-8c39-72084aaa2987` completed in 167,664 host ms in the approved QEMU guest. With AI disabled and provider credentials excluded, the verifier drafted and approved an exact revision in a temporary private copy. All formats matched digest `12f29df5d9112449386e6025fe8c5c04b0b47c0894ba20435b634598fa4a2abc`. Coverage contained four passes, one blocked, one inconclusive, three skipped or inapplicable and three unconfirmed signals. Zero issues exported. Unapproved reads and post-revocation HTML/JSON were denied. No temporary report database or guest remained. The live run created no confirmation decision. Confirmed-issue formats were verified using controlled integration fixtures.
- Existing I02/I04 security regressions ran as part of the local suite. The live I05 path reused the approved I03 guest and its in-run I02 containment gate. No extra I02-only VM was needed for the reporting change. No hosted checks or visual screenshots were run.

### I05 final review

[PR #6](https://github.com/zaid5098/Allvariants-/pull/6), review commit `7ada588` and D073 record the final review against P11/P25/P26, agent handoff, P27/P28 and P32. The renderer now enforces export approval independently. Coverage excludes already-classified observations from other unconfirmed signals. Scoped snapshots continue to reject stale approvals, altered evidence, expiry, revocation and unsafe content.

Final `pnpm verify:i05` exited 0 with 83 TypeScript and 12 Python tests. A single offline capture took 149,702 host ms. HTML, Markdown and JSON matched the approved snapshot digest `ab824cce5f25d34823a4041da91f57862ac6c17ab0d1c5a557d88492ec119dff`, and rendering and export were denied after revocation. The fixture showed four passes, one blocked, one inconclusive, three skipped or inapplicable and three unconfirmed signals. Zero issues were exported in the live run. Confirmed-issue format consistency was tested on controlled integration data. No required hosted checks were configured. I06 can start with separate authorization.

## I04 evidence and review

**VERIFIED_AWAITING_REVIEW** · Branch `i04/evidence` from latest merged main `0e626d3`. Reviewed P09 §§1–8, P10 §§1–4/6, P17, P27/P28 and P31/P32. D070 governs AV-A07/A08/N03 and T-A04/T-S06.

- `apps/runner/{fixture,qemu,state,review}.ts` capture settled attempts from the local isolated runner, provide an explicit single-repeat command and expose private operator review. `packages/persistence/evidence.ts` atomically stores immutable terminal attempts, owner-scoped artifacts and review history. Readback verifies the digest, length, scope, revision and expiry. `packages/contracts/evidence.ts` discards unsupported fields and rejects invalid observations. Diagnostics carry only approved phases/reasons.
- `packages/checks/confirmation.ts` reproduces the same assertion under comparable fixture, browser and policy inputs. Two valid attempts can produce a reviewable candidate. A local operator with a matching audit revision and review sequence must choose an allowed reason. Independent severity, confidence and commercial relevance fields avoid unsupported business or root-cause claims. Layout remains observation-only without visual evidence. A superseded review cannot regain authority on a new revision.
- `pnpm verify` exited 0 with 72 Vitest and 12 Python tests, lint, typecheck, build, source scan and disabled-execution smoke. Evidence tests passed for reopen, missing/altered/expired artifacts, cross-tenant/project/property access, redaction canaries, stale approvals, explicit review and revocation, pass, transient, blocked and incomparable cases.
- `node scripts/verify-evidence.mjs` exited 0. Audit `b072f7b9-68a8-48f4-a837-49f829488d54` ran original and fresh repeat in 266,567 and 158,562 host ms. Distinct attempts yielded 1,148-byte artifacts with digests `a9f9774aff4511f0a0084e63e8b8794ed750ec8a6315b87d9fbaecfd86d8a7f7` and `0790f775447b8dac38b391751f29d6e36d034cb59234bd10c17246bd515017aa`. Final CLI readback reproduced both I03 acceptance matrices and rejected stale and layout confirmations. Two reviewable candidates, one layout observation, zero confirmed. Live testing created no human review record.
- Original I02 fixture CLI exited 0 in 143,619 ms with its six-request scope, six direct and six redirected TCP drops, two UDP drops and cleanup of the 54-task cgroup. No pending usage reservations or VM workdirs remained. No compatibility failure recurred on this trial.
- Rollback: use merged `0e626d3` and retain the ignored evidence file. Local operator identity is the owner OS UID. Hashes detect mismatches and do not attest to a compromised host. Readback expires after seven days. Automatic purge, real-site identity, screenshot redaction, public artifacts and I05 remain outside scope. No services, live site, push or merge.

### I04 final review

[PR #5](https://github.com/zaid5098/Allvariants-/pull/5) and D071 record the final review against P09/P10, P27/P28 and P32. Restrict dismissal to eligible states and allow a revision-bound operator revocation without reading expired or missing evidence. Approval still requires readable, intact artifacts. Tests cover stale and repeated revocation plus cross-tenant denial.

Final `pnpm verify:i04` exited 0 with 73 TypeScript tests, 12 guest-policy tests and two fresh offline VM runs (146,187 and 143,860 host ms). Audit `13d6f027-c606-4a88-a6b5-86802f6400df` persisted distinct attempts and two 1,148-byte integrity-checked artifacts. Navigation and image remained reviewable, layout observation-only, zero confirmed. The suite retained the I02 isolation and policy regressions. GitHub configured no required hosted checks. The earlier full I02 smoke is recorded above. No signed-off finding or external publication was created.

I05 may start with separate authorization and structured synthetic evidence. D071 tracks screenshot redaction, expiry and purge, hosted identity, and local and hosted publication gates.

## I03 fixture checks

**VERIFIED_AWAITING_REVIEW** · Branch `i03/fixture-checks` starts at merged `c8ce4d3`. D068 records the bounded scope. Reviewed P06 §§2–5/8, P07 §§2–4/6/8, P08 §§3–7, P27/P28 and P31/P32 against AV-A01/A02/A04–A06/A13.

- **AV-A01/A02.** `import:prospects` accepts bounded JSON input with a synthetic source and cohort. Canonicalization normalizes host and port, removes fragments and preserves path/query identity. Grouping retains input URLs and source rows, rejects conflicting source IDs and supports withdrawal by source ID. Fit is reported per observation with explicit null factors. Authorization remains separate.
- **AV-A04–A06/A13.** A fixed 800×600 Headless Shell profile samples approved visible links, image decode outcomes and two layout hit tests. The versioned NAV-02, ASSET-01 and UI-02 registry produces expected/observed candidate, pass, blocked, inconclusive or inapplicable outcomes. Report coverage is partial and confirmation count is zero. Link probes are browser GETs without clicking, and both excluded destination and action edges are recorded.
- **Security.** A distinct I03 scope revision reserves 13 exact one-use requests in the existing QEMU guest. Host metering, abort handling, byte and VM limits, package integrity and live firewall checks remain in place. Only one built-in synthetic page is rendered. Route observations are accepted only after final I02 evidence and matching supervisor status logs. No external site, paid service, merge or I04.
- **Review and rollback.** The implementation reuses I02 and adds contracts, a pure check registry, a local import CLI and the synthetic page. The first integration run withheld the report. Code review found duplicate boot probes and separated the page markup by revision. Roll back by using the merged I02 baseline. No new persistence migration or dependency. Host elapsed time includes package setup and emulation. Single profile, synthetic page and per-attempt output only. I04 owns replay for confirmation and durable evidence.

### I03 verification

- `pnpm verify:i03` exited 0, including scan, import boundaries, lint, format, typecheck, build, 63 Vitest tests and 12 Python tests. The synthetic prospect CLI grouped two source rows and preserved both in the audit output after withdrawing one. Tests cover origin and source conflicts, fit unknowns, authorization separation, report completeness, missing correlation, transport errors and unstable layout.
- Live run `33c82f72-b3fc-436d-b5c1-622677e6ba65` completed in 159,997 host ms with Chromium Headless Shell 156.0.8078.79 under QEMU 10.0.13. Fixture revision `i03-v1`, 800×600, fixed scenarios and no randomized inputs. Fixture SHA-256 `23ac53ef553ba0d7016981206338493d6f9f75c84520b4cf6f44345ca2acf9c6`. Firewall SHA-256 `a36083d48203dc8970703fdbf65bd12eaa7a0fb4847af711e9124ce92c87de67`, unchanged from I02.
- Healthy link, image and layout passed. A same-scope 404 page, missing required image and twice-obscured control produced three candidates. Expected redirect passed, intentional hidden control was inapplicable, challenge was blocked, timeout was inconclusive, and action/policy exclusions were skipped. Zero confirmed issues. The worker recorded 66 allowed packets, eight direct and eight redirected SYN drops and two dropped UDP probes. Cleanup emptied the 55-task cgroup. Peak memory was 67,436,544 bytes.
- The diagnostic rerun of the original page reproduced the fail-closed policy denial and still cleared the browser cgroup. The final run passed after separating the bootstrap probes by revision. No external execution is needed for the acceptance matrix. No I04 evidence persistence, external authorization, rollout or merge.

- The I02 compatibility command `node --env-file=db/seeds/runner.env dist/apps/runner/fixture.js` exited 0 in 147,954 host ms. It cleared the 54-task browser cgroup and preserved the six-request scope. Both runs settled their budgets. No pending ledger reservations or VM work directories remained. Staged source scan and Git diff checks passed.

### I03 final review

[PR #4](https://github.com/zaid5098/Allvariants-/pull/4) includes review commit `538a013` and D069. Compared import, fit, withdrawal, coverage and candidate evidence against P06–P08, P27/P28 and P31/P32. Kept one-use requests, pinned inputs, the QEMU firewall and the existing budgets. The review added exact request corroboration, withheld output until supervision and settlement succeeded, and made unexpected optional-element visibility inconclusive.

The reviewed `pnpm verify:i03` exited 0 with 64 Vitest and 12 Python tests. The live acceptance matrix passed in 158,725 host ms with three candidates and zero confirmed issues. The firewall dropped eight direct and eight redirected TCP attempts and two UDP probes. Cancellation emptied the 55-task browser group. CLI import retained both source rows after withdrawal and rejected an unknown source, an external origin and URL credentials. Fixture conclusions are limited to the approved desktop profile. Durable evidence, redaction and independent confirmation remain I04.

The first I02 compatibility run failed closed without a report. Its failure stage was unavailable after cleanup. One retry with a captured synthetic trace exited 0 in 187,916 host ms and passed the six-request isolation and teardown criteria. There were no configured required GitHub checks. I04 can start from merged I03 with separate authorization.

## I02 implementation

Branch `i02/implementation` preserves the review branch at `d283bbc`. D066 records the approved fixture topology and local budget choices. P07/P08, P16/P21, P27 §2, P28 T-A02/T-S01/T-S02 and P31/P32 apply.

- **AV-A03.** Strict scope and dedicated startup profile in `packages/contracts/scope.ts`, `packages/config/runner.ts`, `db/seeds/runner.env` and `apps/runner/fixture.ts`. Exact literal URLs exclude arbitrary hosts, names, ports, ambiguous encodings, credentials and user actions. Six one-use paths cover the page, probes, gate, fixed GET and completion. Only the controlled redirect test issues a redirect. The action uses redirect rejection.
- **AV-N01.** `scripts/preflight/` verifies isolation input hashes before downloads. An offline VM enforces the firewall independently of browser callbacks. It checks a non-root renderer, direct and redirected denial, UDP denial, live controls and cgroup cleanup. `apps/runner/qemu.ts` bounds output, checks ordered evidence and kills the process group on abort. The only supported browser path is the approved Chromium Headless Shell guest. Service workers, forms and frames are restricted by fixture CSP. Upgrade requests are refused. There are no configurable DNS names.
- **AV-N04.** `packages/domain/execution.ts` freezes scope and handles expiry, abort and deadlines. `packages/persistence/reservations.ts` atomically reserves per UTC start day and reconciles once. An advisory file lock serializes invocations in the checkout. nftables caps aggregate loopback bytes. Guest cgroups cap memory, CPU and tasks. A missing budget or failed reservation prevents dispatch.
- **Review and rollback.** Tests in `tests/security/execution.test.ts` and `tests/security/guest.py` cover negative cases. README and package scripts document entry points. The first CLI run failed closed when host proxy settings were absent. Permit them for package acquisition and clear them before preparing the VM. The UDP probe handles local firewall EPERM and independently requires the packet counter. Return to the preserved branch to disable the integrated workflow. Retain the ignored local usage database. No customer schema migration, external target, hosted run, merge or I03 work.

### Verification on the approved host

**VERIFIED_AWAITING_REVIEW** · Final `pnpm verify:i02` exited 0. The metered CLI took 155,429 host ms including setup. It reported verified, 54 worker tasks before cancellation, 63,447,040 peak bytes, 32 allowed packets, five direct and five redirected SYN drops and two UDP drops. The printed counts were rechecked after fixing the output filter for TCP flags. A separate SIGTERM during CLI setup returned cancelled with exit 1 and removed the work directory. No pending ledger reservations or temporary guest directories remained. Host timeout testing used a real subprocess group. The successful guest run exercised live Chromium cgroup cancellation.

- `pnpm verify` exited 0. Scan, import boundaries, lint, formatting, typecheck, build, 57 Vitest cases, nine guest-policy tests and the disabled I01 CLI passed. The guest test suite includes a tampered firewall input. The host suite exercises twenty contenders for one remaining reservation, replay, expiry, cancellation, real subprocess timeouts, output exhaustion, interrupted reservations and rejected evidence. Quota exhaustion tests use controlled inputs without driving the host into OOM.
- The integrated Node CLI passed in 211,968 ms. Renderer UID 10001, seccomp 2, no effective capabilities, no new privileges and separate user/PID/network namespaces. The allowed fixture served the gate, check and completion in order. nftables counted six denied direct TCP SYNs, five redirected SYNs and two UDP drops. The aggregate quota recorded 12,820 bytes. Both control listeners saw only before/after verification. The browser cgroup had 55 tasks and 61,497,344 peak bytes. Cancellation returned −9 and populated 0. A concurrent invocation exited 1 as busy. Four direct CLI checks rejected extra target arguments, disabled execution, production mode and zero allowance.
- Reproduction hashes are pinned in `scripts/preflight/isolation.sha256`. Local script and package integrity depends on a trusted checkout. Verification covers fixed fixture connections and the configured local deny policy. The guest simulates time, the ledger is scoped to one local checkout and historical usage is charged on the starting UTC day. No production identity, real DNS target or external egress validation is implied.

### Final security review

Reviewed the implementation against P07/P08, P16/P21, P27 SEC-01, P28 T-A02/T-S01/T-S02, P31/P32 and D065/D066. Review commit `ad974a5` is in [PR #3](https://github.com/zaid5098/Allvariants-/pull/3). D067 records the resulting controls and trust assumptions. The review tightened raw HTTP method and target checks, restricted access to supervisor serial and policy files, compared live firewall rules before release and after cancellation, and checked post-run allow and deny counters on the host. It also retained cancellation handlers across repeated signals, bounded package preparation, restricted ledger paths and reconciled expiry or timeout outcomes.

`pnpm verify` exited 0 with 58 TypeScript tests and 11 Python tests, including independent SQLite connections contending for one remaining reservation, a changed live firewall and normalized request target rejection. Three direct CLI probes rejected a symlinked state directory, broad state-directory permissions and a symlinked database without modifying their targets.

`pnpm verify:i02` also exited 0 with all 69 tests. The live fixture reported verified in 155,588 host ms. It logged 32 allowed packets, six direct TCP SYN drops, five redirect SYN drops and two UDP drops. The non-root renderer had separate user/PID/network namespaces, seccomp 2, no effective capabilities and no new privileges. The browser group contained 55 tasks before cancellation and the success gate required it to be empty afterward. Peak memory was 61,624,320 bytes. The run used policy digest `a36083d48203dc8970703fdbf65bd12eaa7a0fb4847af711e9124ce92c87de67` and base archive digest `d5dc3c6c274aa673afe577e45b6bcf676610df8257e939f6993c597ca22952a1`. No pending reservations or guest work directories remained. GitHub exposed no required status checks. Hosted CI remains manual under D064. I03 can start from the merged I02 baseline with separate authorization and the existing synthetic boundary.

## I02 infrastructure review

**VERIFIED_AWAITING_REVIEW for the synthetic preflight only** · 2026-12-23 · AV-A03, AV-N01, AV-N04 · P27 §2, P28 T-S01/T-S02, P31/P32. See [D065](DECISIONS.md#d065--i02-infrastructure-preflight-pending-founder-review-2026-12-23) and the [runbook](../scripts/preflight/README.md). Branch `i02/security-preflight` contains earlier evidence at `ddfc1ee` and isolated diagnostic files at `4b8402d`. This review updates decisions, handoff, master context and progress. Application code, CI triggers and execution flags are unchanged.

### Environment and cost findings

The selected Codex computer has Debian 13 x86-64, 8 GiB host cgroup memory, a two-CPU quota and no /dev/kvm. Its rootless Docker daemon still reports cgroup driver none. The available environment change interface offers no kernel or delegation switch. GitHub listed the manual I01 workflow as active. Reads of usage, Actions permissions and repository self-hosted runners returned HTTP 403. No hosted run was submitted. The local solution uses existing compute, signed Debian downloads and temporary extraction. There was no paid activation or production access. Existing account quota consumption was not measured.

### Verification

- The full Chromium desktop executable failed to reach the fixture within the bounded polls. Its 97-task group was emptied on cancellation. The initial Headless Shell trial proved renderer sandboxing but reported a network-service startup timeout. Broad destination counters could include supervisor traffic and were replaced with independent worker-UID-specific TCP SYN counters. Earlier unsuccessful trials are excluded from passing evidence.
- `bash scripts/preflight/check.sh` exited 0 in 233.415 host seconds including package preparation. Verified 22 package hashes. QEMU 10.0.13 TCG, Linux 6.12.117 cloud amd64, Debian Chromium Headless Shell 156.0.8078.79, one vCPU, 3 GiB guest, no NIC or host share. QEMU uses instruction-based guest time and a 480-second outer wall limit. The test checks cgroup values for 1 GiB memory, 128 tasks and 100000/100000 CPU quota. It does not intentionally cause OOM or PID exhaustion.
- Renderer PID 182, UID 10001, no effective capabilities, NoNewPrivs 1, Seccomp 2, distinct user/PID/network namespaces. Guest fixture on 8080 served /, /allowed and /redirect. The kernel accepted 16 packets for 8080 and dropped one browser SYN each for 8081 (direct) and 8082 (302 destination). Both listeners received only the before/after supervisor controls. Browser cancellation via cgroup.kill reduced 55 tasks to populated 0, with process return −9. Peak recorded memory was 62,578,688 bytes.
- First passing SHA-256 values are `96294c36a952ba3e906ce7a8cfed2092eb731799ddc692a85e4bba33305f4372` for the base archive, `a74610722d2548db6dbbd54b3d2b15bde99f919750f51d139d60298fff97cb5a` for the firewall, `683e4ba1a3cc48263a5bda772e4f09238f1ae9114ae32fdf3d489fc97ff38448` for the probe and `7148c003774927cb5b480bce712742c55c01ac794cbbd1d17eab434e47fdbb23` for the VM launch script.
- A fresh export of the staged files matching `4b8402d` repeated the full command in 202.151 host seconds (exit 0). Same renderer protections and allowed requests. Two direct SYN packets and one redirected SYN were dropped. Only supervisor controls reached either listener. Cancellation cleared all 53 tasks, peak memory 60,563,456 bytes. Firewall, launcher, probe and browser hashes matched. The second base archive SHA-256 was `f645dd85a8b49af34175b5b5ec6ee464e1c3c72714e6b650994c480bf75bcdc9`. The builder includes file metadata and does not promise bit-identical archives.
- `pnpm verify` exited 0 after formatting the runbook. Source scan, lint, dependency boundaries, formatting, strict typecheck, build, 29 tests and the disabled-execution CLI passed. No I02 product implementation, live target, deployment or I03 activity. Review this topology before proceeding. Further tests in the handoff cover integrated policy, budgets, timeouts and network paths beyond this fixed case.

## I02 security preflight

**BLOCKED on native/rootless Docker, historical** · 2026-12-23 · Fetched merged main `8a8b90b` (PR #2). Branch `i02/security-preflight`. P07/P08/P16/P21/P27 §2, P28 and P31/P32 govern AV-A03/N01/N04. Synthetic probes used disposable images imported from installed Debian binaries. Only HANDOFF and PROGRESS changed in the repository. No I02 implementation or I03 work.

- **Sandbox failed.** Host `unshare -Urn true` exited 1 on a read-only UID map. Inside rootless Docker the same namespace request returned EPERM (1). Chromium 156.0.8078.79 reported its version (0). Headless `--dump-dom chrome://sandbox` failed first on helper ownership. Repacking with root ownership inside the image retained all runtime restrictions. Chromium then failed namespace creation with EPERM and premature zygote exit (139). Image ID prefix `554cc0cf29fa`. No sandboxed renderer or browser cancellation evidence.
- **Worker isolation partially verified.** Docker 29.9.2, built-in seccomp, UID/GID 10001, all capabilities dropped, no-new-privileges, no binds, read-only root, 64 MiB temporary filesystem and 64 MiB shared memory, process CPU limit 15/20 seconds, nproc 128, nofile 512. Worker launch script SHA-256 `bb2905b03d8319f5f13bba5f72d9a2567de319fc566f944b5852d9a33dcac620`. Docker reported cgroup driver none. `docker top` failed on a missing cgroup (1). In-worker procfs showed a Python parent and sleep child. Docker kill succeeded and the auto-removed worker disappeared. A fresh worker lacked the previous marker (0). Aggregate resource caps and browser tree termination remain open.
- **Network evidence limited to non-browser clients.** Python 3.13 on `--network none` saw only loopback and no IPv4 routes. Owned fixture returned 200. Direct access and a followed 302 to a separate internal Docker canary returned ENETUNREACH (probe 0). Its peer control also failed (1), so that result is inconclusive. A second canary in a separate loopback namespace returned 200 from inside its namespace before and after testing. Direct and redirected worker attempts to the same port returned ECONNREFUSED (probe 0). The listener logged only both controls. This proves loopback separation. Browser traffic, a working independent network allowlist, DNS and redirects at an external enforcement boundary remain unverified.
- **Regression checks.** `pnpm verify` exited 0 including scan, lint, boundary checks, format, typecheck, build, 29 tests and the execution-disabled fixture CLI. The failed security gate defers scope, budget, timeout and browser integration tests. Review the dedicated VM alternative in HANDOFF and repeat preflight before proceeding.

## I01 fixture scaffold

**VERIFIED_AWAITING_REVIEW** · 2026-12-23 · I00 accepted. Authorized fixture-only implementation on `i01/scaffold` from fetched `origin/main` at `dcce3da729c6150dddacf9bb4ffd013da2a43bc5`. Scope follows P31/P32, P17–P19, P27/P28 and K03. See D063 for pins and license review.

- AV-N07 — `apps/runner/cli.ts`, `packages/{config/local,contracts/fixture,domain/verify,persistence/sqlite}.ts`, `db/migrations/001.sql`, `db/seeds/fixture.json`. The CLI binds a storage port to SQLite. `tests/integration/sqlite.test.ts` exercises schema creation, replay preserving rows, scoped readback, tenant/project foreign keys, uniqueness, origin restriction, unknown version rejection and transactional rollback. Only a 0→1 migration exists. Closing the in-memory database discards the fixture. No durable downgrade is needed.
- AV-N12 — `tests/security/config.test.ts` covers missing and unsafe profile settings, invalid scope, IDs and incompatible catalog fields before writes. Root tooling includes `.node-version`, `.env.example`, package.json, pnpm workspace and lock YAML, both tsconfigs, biome.json, `scripts/{scan,boundaries}.mjs` and `.github/workflows/verify.yml`. README, AGENTS, CONTEXT_INDEX, master context, handoff, decisions and P31 status updated.
- Local Linux x64, Node 24.22.3, pnpm 11.25.0, SQLite 3.54.1. Synthetic v1, fixed IDs, no random inputs, .env.example SHA-256 `d03e4183d473c88331674552dd410227912b37183782e4985c1860c7ad1723a3`. npm metadata used writable temporary caches after home-cache failure. Removed automatically added age exceptions by selecting Biome 2.6.9. Retried clean clone with `--no-hardlinks` after cross-device failure. Excluded emitted tests after initial duplicate discovery.
- Clean local clone plus pending files, cached package store, no existing node_modules or dist. `pnpm install --frozen-lockfile --ignore-scripts` exited 0 (5.9 s). `pnpm verify` exited 0 (49.185 s), including scan, lint and boundary checks, format:check, typecheck, build, test (28 passed across two files, none skipped, 930 ms) and fixture. Separate `pnpm audit` exited 0 with no known vulnerabilities. Direct `node --env-file=.env.example dist/apps/runner/cli.js` exited 0, with execution enabled, unknown scope or an extra argument each exiting 1 as expected with generic output. `git diff --check` and `git diff --cached --check` exited 0.
- No paid services, customer data, push or deployment. Manual read-only CI unactivated. Hosted CI, browser, independent network enforcement and hosted storage were outside I01. No full security assurance from the pattern scan. The missing commercial catalog still blocks paid entitlement enforcement. Review I01 before any separately authorized I02 work.

### I01 review rerun

Reviewed against P17–P19, P27/P28, P31/P32 and K03. Fixed seed rollback on fixture mismatch and added staging-area coverage to the masked secret scan. The clean local rerun used a cached package store and no existing node_modules or dist. Frozen install, dependency audit, `pnpm verify`, both targeted test suites and the staged diff check each exited 0. The full suite passed 29 tests with zero skips (25 security and four SQLite integration). Three CLI negative cases exited 1 with generic output. The staged-secret canary was rejected without logging its value.

[PR #2](https://github.com/zaid5098/Allvariants-/pull/2) carries the reviewed implementation and this evidence. Both pinned action commits resolved on GitHub. Main reported no required status checks. Billing and Actions configuration reads returned HTTP 403. Hosted execution was skipped because the free allowance could not be verified. D064 records the gate. See the handoff for the remaining I02 sandbox and connection-boundary proof.

## Historical restoration checkpoint

- Cloud inventory: Linux x86_64, 5 logical CPUs, approximately 34 GB RAM and 60 GB free workspace disk. Git 2.56.1, Node 24.22.3, pnpm 11.25.0, Chromium 156.0.8078.79, Python 3.12.14 and Docker CLI 29.9.2 reported available. Browser launch, Docker daemon access and independent egress have yet to be proven. The executable workspace will choose and pin its own supported toolchain.
- Repository checks passed: `git fsck --full` and `git diff HEAD --check`. Python standard-library checks confirmed 65 preserved, readable Markdown files (40 byte-for-byte unchanged, 25 edited), 53 resolved local links including 11 heading anchors, all 14 P31/P32/task-route rows aligned, and 32 present numbered specs plus conditional P14. P33 and the current L01–L04 ownership were verified.
- Configuration checks passed: `git check-ignore` covered eight local secret, state, dependency and output examples. The environment template remains trackable and contains blank or fail-closed values. The 24 external Markdown URLs were left unqueried. Application install, lint, typecheck, build and product tests are inapplicable at this checkpoint.
- The founder approved I00 and authorized the V16 documentation merge. I01 requires separate authorization, including any installation.

## I00 preflight — accepted

**Trace:** I00 / R0, AV-N12. The founder approved the V16 restoration and authorized I00 only. At preflight start the checkout at `/workspace/Allvariants-` was clean on `docs/v16-restoration`. GitHub reported private visibility and main as the default branch. PR #1 pointed to `bec6f6f68c38f3f090793e8edbeb121d601c3b50`. A comparison of GitHub's recursive Git tree with `git ls-tree -rz HEAD` matched all 67 blob paths, modes and object IDs, including the 65 Markdown files and both safe configuration files.

| Check | Actual result |
|---|---|
| `uname -srmo`, OS release, `nproc`, `free -m`, `df -h .`, cgroup limits | Debian 13, x86_64, Linux 6.18.64, 5 visible logical CPUs with a 4-CPU cgroup quota, 32 GiB cgroup memory limit, about 60 GiB free workspace disk. |
| Tool version commands | Git 2.56.1, Node 24.22.3, pnpm 11.25.0, Corepack 0.36.0, Chromium 156.0.8078.79, Python 3.12.14 and Docker CLI 29.9.2. Each exited 0. |
| Required checkout paths, `git fsck --full --no-dangling`, local config and ignore checks | Passed. Config example uses disabled execution, AI and email settings and zero resource budgets. Actual environment files were absent at the root. |
| `unshare --user --map-root-user --net true` | Exit 1. The UID map was read-only. Direct namespace creation through this path is unavailable. |
| Local Docker version/info and image inventory | Local server 29.9.2, rootless with seccomp reported. No cached images. Container startup and egress were untested. `/dev/kvm` absent. |

**Archive assessment.** The structured catalog is the substantive gap before enforcing or publishing exact paid tiers and quotas. I01's catalog validation could use a clearly labeled synthetic fixture after scope approval, with no representation of paid limits. P17–P19, P27/P28, K03 and P32 give enough direction to propose the fixture-only I01 scope. The missing shared master contract and 13 expanded prompts add execution detail and should be reconciled if recovered. P32 provides the existing reviewed brief and shared completion instructions for each unit. Eight universal guides are reference material. The seven absent research artifacts, including the evidence ledger, matter when source provenance or specific claims are relied on. They do not block the local scaffold. P14 is conditional and deferred.

**Proposed I01 for later approval.** Evaluate pinning the detected Node 24.22.3 and pnpm 11.25.0 with a minimal strict TypeScript workspace, validated config, local SQLite migration and synthetic seed, narrow CLI and reproducible test/build commands. Verify dependency compatibility as part of that unit. Keep external integrations disabled. Before I02 browser execution, review a rootless Docker fixture network or another approved isolated environment, then prove allowed fixture traffic and independent denial of outside connections, alongside browser sandboxing. Codex quota and future spend are unknown. No installs, image pulls, browser execution, application tests or development began in I00. Only the current handoff and progress records were edited during I00.

### Deferred blockers by milestone

| Milestone | Deferred item and action |
|---|---|
| I01 / CI | Confirm included runner minutes, hard spend ceiling, permissions and approval before hosted CI use. Local suites remain available. |
| I02 / runtime parity (I07) | Prove deny-by-default network and redirect controls, non-root sandbox, cancellation and resource ceilings on the selected runtime. The current QEMU fixture is local; investigate intermittent Chromium startup before relying on hosted operation. |
| I04–I05 / evidence release (I07) | Before screenshot display/export prove visual redaction, metadata stripping, safe encoding and recorded review. Preserve structured evidence expiry, revision checks and revocation. |
| I06 / P33 / I09 / I10 usability | Complete narrow viewport, keyboard, zoom and assistive-technology coverage where open. P33 hosted identity waits for I07; individual admin actions depend on owning service and explicit authorization. |
| I07 / hosted R2 | Verify selected provider identity/MFA, role and tenant checks, transport, secure storage, grant and named-recipient access, redaction, adapter parity, isolated execution, restore/rollback and revocation/tombstone reconciliation, contractual retention and provider backup aging, approved terms and measured hard cost caps. Keep external publication blocked. |
| I08 / external acquisition | Recover or independently verify the missing validation and source ledger before relying on their claims. Complete legal/source/permission, named target scope and hosted R2 readiness, sender identity, supported opt-out, recipient and outreach approval. Authorize each external activity separately. |
| I09 / paid pilot | Recover and approve the structured catalog before enforcing paid entitlements. Verify entity, jurisdiction, tax and privacy readiness, signed agreements and asset authority, exact permitted scope, real manual invoice and trusted payment verification and reconciliation (including withdrawal/reversal, disputes and refunds), approved credential storage, emergency revocation, and measured cost/effort against commercial limits. Require applicable hosted R2 and runtime gates before real customer delivery or testing. |
| I10 / external pilot close | Fixture-local retest, closeout, access revocation and credential reference cleanup are implemented. Before real closeout verify customer delivery, provider credential rotation, agreed retention/deletion, customer-specific scope and contracts, and the applicable hosted R2 gates. I11 rehearses these controls locally. Verify retention and recovery on the approved runtime before recurring use. |
| I12 / recurring portal | Reconcile approved catalog and recurring entitlements, production identity, portal roles, offboarding and deletion before recurring customer access. Reuse I07 and I11 publication, retention and restore gates. |
| I11 | Local synthetic scheduling, purge, fencing, fail-closed restore and pause drills only. Before recurring use prove approved cadence and catalog, distributed clock and atomic quotas, runner isolation and capacity, independent alerts, provider settlement, live recipient authorization and delivery reconciliation, encrypted backups and aging, deletion and revocation replay, credential rotation and measured restore and rollback on the selected runtime. |
| I13 / conditional P14 | Recover research evidence or replace it with verified sources before commercial or benchmark claims. Runtime prompts and paid AI remain conditional and separately approved. |
| I01–I13 where applicable | Recover missing expanded task briefs and universal guidance if a material scope question cannot be resolved by tracked specs and P32. |


## 1. Historical workstream records

| Workstream | Status | Evidence / next action |
|---|---|---|
| Universal founder guidance (U01–U08) | DRAFT — EXISTS | Eight Markdown files under `../universal/`; preserved from prior batches |
| Master register (C00) | DRAFT — EXISTS | `../CONTEXT_INDEX.md` updated for this batch |
| Project continuity (C01–C05) | DRAFT — EXISTS | Five files in this directory, including refreshed handoff |
| Business context (B01) | DRAFT — EXISTS | `../docs/business/BUSINESS_CONTEXT.md` |
| Market research (B02) | DRAFT — EXISTS | E01–E22 dated public desk research; no buyer validation |
| Business strategy and customer intelligence (B03–B04) | DRAFT — EXISTS | Broader cohort hypotheses, qualification rubric and offer positioning |
| B05 pricing/economics, K02–K03 and draft catalog | DRAFT — EXISTS | Proposed managed plans, comparison, cost scenarios, quota logic; not approved or implemented |
| Business specs (B06–B07) | DRAFT — EXISTS | Sales/distribution and project learning exercises |
| Acquisition specs (P06–P07) | DRAFT — EXISTS | Prospect contracts, source gates and bounded website intelligence |
| Audit/evidence/scoring/demo (P08–P11) | DRAFT — EXISTS | P08–P11; typed check registry, verification, scoring and publication workflow; no code |
| Product vision, PRD, features, journeys, scope (P01–P05) and monitoring (P12) | DRAFT — EXISTS | Batch 06; requirements IDs, release gates, agent exports, independent retest and recurring delivery contracts |
| Agent and research addenda | DRAFT — EXISTS | Three post-V05 documents now included; no integrations or training |
| Architecture/design/engineering specs | DRAFT — EXISTS | P16–P31, functional UX only; P13/P15 optional AI specs drafted; no code |
| Runtime and Codex prompts | P32 DRAFT — EXISTS; P14 CONDITIONAL | I00–I13 briefs prepared; no unit executed |
| Actual application source, implementation and tests | NOT STARTED / NOT VERIFIED | No implementation repository state established here |
| Customer acquisition and paid delivery | NOT STARTED / NOT VERIFIED | No actual prospect audit, outreach, payment or renewal established |
| Legal, billing, guides, copy, actual product review | PLANNED | Create at relevant stages; not final policies or claims |

No percentages are assigned to unimplemented systems. Document existence is not approval, engineering verification or commercial success. Current files constitute a local downloadable snapshot; no remote repository synchronization is claimed.

## 2. Milestones and acceptance gates

| Milestone | Exit criteria | Dependencies |
|---|---|---|
| M0 Context foundation | Universal files, index, project context, decision log, question log, B01 and handoff exist; reconcile statuses | Complete as drafts in this batch |
| M1 Evidence-driven opportunity | Dated first-party/independent sources; alternatives incl. do nothing; credible paying category; agency/SaaS/commerce comparison; permitted prospect sources; revised assumptions | B02–B04 and evidence ledger |
| M2 Acquisition specification | Prospect eligibility and sources; bounded target discovery; check catalog and authorization modes; evidence and severity rubric; private demo; test metrics; clear outreach offer | P06–P11, B05–B06, P27/P28 minimum safety criteria |
| M3 Implementation readiness | Scoped PRD, architecture, schemas, API interfaces, dependency choices, cost caps, acceptance tests and relevant design; founder permits coding; AGENTS and task briefs | Relevant P/K/W specs, current provider checks |
| M4 Working acquisition slice | Controlled fixtures with known defects; automated tests; bounded audits; redaction; genuine evidence; reproducible private report; manual approval; measured cost/time | Implementation and security review; not yet started |
| M5 First outreach and paid pilot | Suitable candidates; permitted audits; reviewed evidence; compliant manual outreach; actual payment; agreed scope, authorization, payment path and support boundaries | M4, B06, commercial/legal minimums |
| M6 Repeatable recurring service | Scheduled authorized tests, deduplicated incidents, alerts, secure workspace/report delivery, metering/limits, recovery; actual renewals and bounded labor | P12, client operations, commercial and legal readiness |
| M7 Stable 4–5 client operation | Target income assessed against collected revenue, direct costs, labor, renewal and founder time; refine or pause expansion | Real operating evidence |

Milestones are gates, not a calendar promise. M1–M3 may overlap where independent. M5 does not require a public self-service launch or full billing automation. A secure limited paid service can be offered before later optional features, only if agreed scope is deliverable. Do not declare a gate complete without evidence.

## 3. Metrics to establish once work begins

Acquisition: qualified accounts, permitted audits completed, verified material findings, approved demos, delivered outreach, relevant replies, paid pilots and recurring conversions. Use unique account denominators and report the period; distinguish bounced mail and non-response. Track why prospects were excluded and what objections recur. Do not invent conversion forecasts as actuals.

Quality: known-defect recall and false positives on controlled fixtures, verification pass rate, blocked/inconclusive rate, runtime, retries, redaction and private link access tests. A high finding count is not a quality goal. See future P09/P10/P28 for exact thresholds and benchmark design.

Operations: browser minutes, storage, model calls, direct provider cost, manual minutes per audit, onboarding hours, test repair hours, incidents and time to verified notification within the contracted service window. Finance: cash collected, recurring revenue excluding one-time pilots, direct expenses, fees, refunds, unpaid invoices and labor value. B05 defines draft budget assumptions.

No baseline measurements exist yet. A metric is recorded only when the relevant activity is actually observed.

## 4. Historical next actions and session update format

Next: K04/K05/K06 and applicable commercial/legal readiness, repository preparation and prompts only when explicitly requested. P29–P31 drafted. P16–P21 drafted. P08–P11 drafted. B06/B07/P06/P07 exist as drafts. M1 desk-research artifacts exist as drafts; actual paid demand remains unvalidated. D019 supersedes D004; D023 supersedes D009/D010 as the current provisional quote hypothesis. Batch 02 created B02–B04 and E01–E22, refreshed project continuity and preserved all universal files. No code, prospect scans or outreach.

For each session append: date, objective, actual artifacts/changed paths, checks and observed results, decisions affected, unresolved blockers and next concrete action. Update index and handoff; do not rewrite all universal files. For code work include commit/branch if available, commands run, actual test results and deployment state. No claimed build or test completion without execution evidence.

Batch 04: D025–D027 and E30–E35 recorded; pricing draft catalog 0.2, introductory and private Starter rules reconciled. No scans, code, outreach, payment or tests executed.

Batch 05: P08–P11 created; E36–E39 and D028–D030 recorded. Acquisition engine specifications P06–P11 now exist as drafts. No code, fixtures, external tests, published demos, prospects contacted or paid customers. Remaining gate work includes P27/P28 safe execution and publishing tests.

Batch 06: P01–P05 and P12 created; incorporated three post-V05 addenda, D031–D034. Restored canonical V05 ZIP baseline because individually mounted files were older. No implementation, product tests, external audits, outreach or revenue. Documentation gates only.

Batch 07: P16–P21 drafted; official provider desk research E40–E54, D035–D038. Proposed stack and contracts only. No code, migrations, provider deployment, actual test execution, outreach or payments. Q08/Q22 remain open pending compatibility and network isolation tests.

Batch 08: P27/P28/P13/P15 drafted, E55–E65 and D039–D041 recorded. 63 checklist rows mapped to future checks; none tested. Fixture and AI evaluation plans only, no actual product, benchmark, security audit, provider activation, training, outreach or payment. Next P22–P26 design then P29–P31; prompts deferred.

Batch 09: P22–P26 functional UI/report specs drafted; D042 records founder-directed visual deferral. V08 canonical archive restored because individually mounted files were older. No final design decisions, UI implementation, generated customer reports, scans, model training or outreach. Next P29–P31; prompts deferred until requested.

Batch 10: P29/P30/P31 drafted; E66–E70 and D043–D045 added. Reliability targets, restore design and I00–I13 build increments remain proposals. V09 baseline matched all 55 archived files before changes. No actual tests, repository scaffold, production deployment, paid service or outreach. Next commercial/legal readiness; no final design or prompts.

Batch 11: three research documents drafted, E71–E98 (28 URLs) logged; D046–D048 recorded. Desk research across Reddit, HN, G2, Capterra, Product Hunt, GitHub issues and vendor sources. V10 restored as canonical baseline because seven mounted files differed. No user interviews, competitor hands-on trials, live prospect scans, code, payments or benchmark execution. Next Batch 12 simplified usage metering and manual invoice/account lifecycle, then legal minimums and repo preparation. Universal and pricing unchanged.

Batch 12: K04–K06 drafted, E99–E104 and D049–D051 recorded. All 61 canonical V11 files matched before changes. Manual commercial flow, usage accounting, renewal and exceptions specified, no automated payment features. Pricing and universal guidance unchanged. No live invoice, merchant onboarding, code, actual product test or legal/tax conclusion. Next Batch 13 applicable legal/service/privacy readiness, then repository/context consolidation and Codex prompts only when requested.

Batch 13: four framework documents plus one deduplicated founder-reference intake created; E105–E118 and D052–D054 added. No final policy, agreement, public documentation, legal approval, code or external activity. Next repository consolidation (Batch 14), prompts only when explicitly authorized.

Batch 14: V13 69-file archive verified and matched. Six repository/context artifacts prepared; U07 context protocol updated; P19/P31 references and control files reconciled. E119–E121 and D055–D057 logged. No product code, Git init, toolchain selection, actual application tests, deployment or external activities. Packaging checks verify archive integrity and source changes only. Next P32 on request, then authorized local I00/I01.

Batch 15: P32, session checkpoint template and archived V14 handoff created. Current handoff, task routes, index, master context, decisions, questions, progress, README, AGENTS and P19/P31 reconciled. D058–D059 added. Pricing and universal files unchanged. All I00–I13 NOT_STARTED. No actual code, Git init, installation, tests, deployment or external activity. Next explicit I00 approval only.

Batch 16: restored canonical V15 archive (five individually mounted files differed). Expanded I00–I13 into task-specific master files, shared contract, strategy synthesis and repository setup. Updated current routing, handoff and controls; D060–D061. No code, Git init, installs, product tests, external actions or paid AI. Next I00 only after founder authorization.
