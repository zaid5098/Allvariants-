import { createHash } from "node:crypto";
import type { DatabaseSync } from "node:sqlite";
import { z } from "zod";
import type { FixtureEvidence } from "../../packages/contracts/evidence.js";
import type { Fixture } from "../../packages/contracts/fixture.js";
import type { ApprovedReport } from "../../packages/contracts/report.js";
import { evidenceStore } from "../../packages/persistence/evidence.js";
import { reports } from "../../packages/persistence/report.js";
import { fixtureReservationMs } from "../runner/run.js";
import type { fixturePilots } from "./pilot.js";
import type { operatorState } from "./state.js";

const id = z.uuidv4();
const digest = z.string().regex(/^[a-f0-9]{64}$/);
const target = z.enum(["/missing", "/missing-image"]);
export const closeoutActions = [
	z.strictObject({ action: z.literal("pilot-corroborate"), id, key: id }),
	z.strictObject({
		action: z.literal("pilot-retest"),
		id,
		key: id,
		report: id,
		digest,
		target,
		build: z.enum(["before", "fixed"]),
	}),
	z.strictObject({ action: z.literal("pilot-close-draft"), id, report: id }),
	z.strictObject({ action: z.literal("pilot-close"), id, report: id, digest }),
	z.strictObject({
		action: z.literal("pilot-close-export"),
		id,
		format: z.enum(["json", "markdown"]),
	}),
] as const;
const dispatch = z.discriminatedUnion("action", [
	closeoutActions[0],
	closeoutActions[1],
]);
type Dispatch = z.infer<typeof dispatch>;
type Job = {
	run: string;
	pilot: string;
	repeat_of: string | null;
	mode: "corroborate" | "before" | "fixed";
	authorization: string;
	report: string | null;
	digest: string | null;
	target: z.infer<typeof target> | null;
};

const hash = (value: string) =>
	createHash("sha256").update(value).digest("hex");

function compatible(before: FixtureEvidence, after: FixtureEvidence) {
	return (
		before.fixture === after.fixture &&
		before.image === after.image &&
		before.configuration === after.configuration &&
		before.policy === after.policy &&
		before.browser === after.browser &&
		before.viewport.join() === after.viewport.join()
	);
}

export function closeouts(
	db: DatabaseSync,
	evidenceDb: DatabaseSync,
	owner: Fixture,
	state: ReturnType<typeof operatorState>,
	pilots: ReturnType<typeof fixturePilots>,
	actor: string,
) {
	const keys = [owner.tenantId, owner.projectId, owner.propertyId];
	const scope = JSON.stringify(keys);
	const evidence = evidenceStore(evidenceDb, owner, pilots.clock);
	const reportsStore = reports(evidenceDb, owner, pilots.clock);
	db.exec(`CREATE TABLE IF NOT EXISTS i10_retest (
 scope TEXT NOT NULL, run TEXT NOT NULL UNIQUE, pilot TEXT NOT NULL,
 repeat_of TEXT, mode TEXT NOT NULL, authorization TEXT NOT NULL,
 report TEXT, digest TEXT, target TEXT, actor TEXT NOT NULL, at INTEGER NOT NULL
 ) STRICT;
 CREATE INDEX IF NOT EXISTS i10_retest_pilot ON i10_retest(scope,pilot);
 CREATE UNIQUE INDEX IF NOT EXISTS i10_single_corroboration ON i10_retest(scope,pilot) WHERE mode='corroborate';
 CREATE TRIGGER IF NOT EXISTS i10_retest_immutable BEFORE UPDATE ON i10_retest
 BEGIN SELECT raise(ABORT,'Immutable retest request'); END;
 CREATE TABLE IF NOT EXISTS i10_close (
 scope TEXT NOT NULL, pilot TEXT NOT NULL, report TEXT NOT NULL,
 body TEXT NOT NULL, digest TEXT NOT NULL, actor TEXT NOT NULL, at INTEGER NOT NULL,
 PRIMARY KEY(scope,pilot)
 ) STRICT;
 CREATE TRIGGER IF NOT EXISTS i10_close_immutable BEFORE UPDATE ON i10_close
 BEGIN SELECT raise(ABORT,'Immutable closeout'); END;`);
	const job = (key: string) =>
		db
			.prepare("SELECT * FROM i10_retest WHERE scope=? AND run=?")
			.get(scope, key) as Job | undefined;
	const baseline = (pilot: string) => {
		const run = pilots.baseline(pilot);
		if (!run || !state.ownsAudit(run))
			throw Error("Verified pilot baseline required");
		return run;
	};
	const source = (
		pilot: string,
		reportId: string,
		expected?: string,
		exporting = false,
	) => {
		const approved = reportsStore.read(reportId, exporting);
		if (
			approved.content.audit !== baseline(pilot) ||
			approved.content.outcome !== "verified" ||
			!approved.content.sourceEvidence.length ||
			(expected !== undefined && approved.contentDigest !== expected)
		)
			throw Error("Approved pilot source required");
		const view = evidence.read(approved.content.audit);
		const latest = view.attempts.at(-1);
		if (approved.content.issues.length) {
			const [first, repeat] = view.artifacts;
			if (!first || !repeat || !compatible(first.capture, repeat.capture))
				throw Error("Incompatible source captures");
		}
		if (!latest || state.job(latest.id)?.outcome !== "verified")
			throw Error("Verified pilot source required");
		return approved;
	};
	const validateFinding = (
		pilot: string,
		request: Pick<Job, "report" | "digest" | "target">,
	) => {
		if (!request.report || !request.digest || !request.target)
			throw Error("Approved finding required");
		const approved = source(pilot, request.report, request.digest);
		if (
			!approved.content.issues.some((issue) => issue.target === request.target)
		)
			throw Error("Approved finding required");
		return approved;
	};
	function binding(request: Dispatch) {
		return request.action === "pilot-corroborate"
			? {
					mode: "corroborate" as const,
					report: null,
					digest: null,
					target: null,
				}
			: {
					mode: request.build,
					report: request.report,
					digest: request.digest,
					target: request.target,
				};
	}
	function comparison(row: Job, approved: ApprovedReport) {
		const receipt = state.job(row.run);
		if (!receipt?.finished) throw Error("Pilot work is pending");
		const empty = {
			attempt: row.run,
			build: row.mode,
			outcome: receipt.outcome,
			evidence: null,
		};
		if (receipt.outcome !== "verified")
			return {
				...empty,
				reason: "run-incomplete",
				result: "inconclusive" as const,
			};
		if (receipt.audit !== row.run) throw Error("Invalid retest receipt");
		const result = evidence.read(row.run);
		const observed = result.artifacts[0];
		const original = evidence.read(approved.content.audit).artifacts[0];
		if (!observed || !original || result.revision !== 1)
			throw Error("Retest evidence unavailable");
		const before = original.capture;
		const after = observed.capture;
		const scopeMatches = compatible(before, after);
		const coverage = result.coverage[0];
		const assertion =
			row.target === "/missing"
				? coverage?.map.pages.find((page) => page.requested === row.target)
				: coverage?.assets.find((asset) => asset.path === row.target);
		const modeMatches =
			row.mode === "fixed"
				? after.responses["/missing"] === 200 &&
					after.responses["/missing-image"] === 200
				: after.responses["/missing"] === 404 &&
					after.responses["/missing-image"] === 404;
		const assertionState =
			scopeMatches && modeMatches ? assertion?.state : undefined;
		return {
			...empty,
			evidence: observed.manifest.sha256,
			reason: !scopeMatches
				? "environment-mismatch"
				: !modeMatches
					? "fixture-build-mismatch"
					: assertionState === "pass" || assertionState === "candidate"
						? "comparable-assertion"
						: "assertion-incomplete",
			observed: assertion?.observed ?? null,
			result:
				assertionState === "pass"
					? ("pass" as const)
					: assertionState === "candidate"
						? ("fail" as const)
						: ("inconclusive" as const),
		};
	}
	function projection(pilot: string, approved: ApprovedReport) {
		const rows = db
			.prepare(
				"SELECT * FROM i10_retest WHERE scope=? AND pilot=? AND mode<>'corroborate' ORDER BY rowid",
			)
			.all(scope, pilot) as unknown as Job[];
		if (
			rows.some(
				(row) =>
					row.report !== approved.id || row.digest !== approved.contentDigest,
			)
		)
			throw Error("Retest source changed");
		const issues = approved.content.issues.map((issue) => {
			let passed = false;
			let status: "unresolved" | "resolved" | "inconclusive" | "reopened" =
				"unresolved";
			const attempts = rows
				.filter((row) => row.target === issue.target)
				.map((row) => {
					const attempt = comparison(row, approved);
					switch (attempt.result) {
						case "pass":
							status = "resolved";
							passed = true;
							break;
						case "fail":
							status = passed ? "reopened" : "unresolved";
							break;
						case "inconclusive":
							status = "inconclusive";
							break;
					}
					return { ...attempt, status };
				});
			return {
				check: issue.check,
				target: issue.target,
				expected: issue.expected,
				originalObserved: issue.observed,
				originalAttempts: issue.attempts,
				originalEvidence: issue.evidence,
				status,
				retests: attempts,
			};
		});
		return {
			version: 1,
			label: "Synthetic fixture pilot closeout",
			pilot,
			originalReport: approved.id,
			originalDigest: approved.contentDigest,
			originalAudit: approved.content.audit,
			originalRevision: approved.content.revision,
			originalEvidence: approved.content.sourceEvidence,
			originalCoverage: approved.content.coverage,
			agreedCoverage:
				"One offline desktop journey with read-only navigation and image assertions.",
			issues,
			limitations:
				"Sampled fixture only. Blocked or incomplete checks do not establish improvement.",
			nextStep:
				"Review unresolved and inconclusive checks before agreeing to any further scope.",
		};
	}
	const closed = (pilot: string) =>
		db
			.prepare(
				"SELECT report,body,digest FROM i10_close WHERE scope=? AND pilot=?",
			)
			.get(scope, pilot);
	return {
		job,
		replay(row: Job, request: Dispatch) {
			const fields = binding(request);
			if (
				row.pilot !== request.id ||
				row.mode !== fields.mode ||
				row.report !== fields.report ||
				row.digest !== fields.digest ||
				row.target !== fields.target
			)
				throw Error("Fixture job key conflict");
		},
		reserve(request: Dispatch, now: number) {
			const authorization = pilots.requireActive(
				request.id,
				now,
				fixtureReservationMs,
			);
			const fields = binding(request);
			let repeat: string | null = null;
			if (request.action === "pilot-corroborate") {
				repeat = baseline(request.id);
				const original = evidence.read(repeat);
				if (
					original.revision !== 1 ||
					!original.findings.some(
						(item) => item.state === "candidate" && item.check !== "UI-02",
					)
				)
					throw Error("Fixture corroboration unavailable");
			} else {
				validateFinding(request.id, fields);
				if (
					db
						.prepare(`SELECT 1 FROM i10_retest WHERE scope=? AND pilot=? AND report IS NOT NULL
 AND (report<>? OR digest<>?)`)
						.get(scope, request.id, fields.report, fields.digest)
				)
					throw Error("Retest source changed");
			}
			db.prepare("INSERT INTO i10_retest VALUES(?,?,?,?,?,?,?,?,?,?,?)").run(
				scope,
				request.key,
				request.id,
				repeat,
				fields.mode,
				authorization,
				fields.report,
				fields.digest,
				fields.target,
				actor,
				now,
			);
		},
		allowed(row: Job, now: number) {
			if (pilots.requireActive(row.pilot, now) !== row.authorization)
				return false;
			if (row.mode !== "corroborate") validateFinding(row.pilot, row);
			return true;
		},
		draft(pilot: string, report: string) {
			pilots.requireStarted(pilot);
			if (state.active()) throw Error("Pilot work is pending");
			const content = projection(pilot, source(pilot, report));
			return { content, digest: hash(JSON.stringify(content)) };
		},
		close(pilot: string, report: string, expected: string, now: number) {
			const existing = closed(pilot);
			if (existing) {
				if (existing.report !== report || existing.digest !== expected)
					throw Error("Closeout conflict");
				return { digest: expected };
			}
			const draft = this.draft(pilot, report);
			if (draft.digest !== expected) throw Error("Closeout revision changed");
			db.prepare("INSERT INTO i10_close VALUES(?,?,?,?,?,?,?)").run(
				scope,
				pilot,
				report,
				JSON.stringify(draft.content),
				expected,
				actor,
				now,
			);
			pilots.close(pilot, now);
			return { digest: expected };
		},
		export(pilot: string, format: "json" | "markdown") {
			const saved = closed(pilot);
			if (!saved || typeof saved.report !== "string")
				throw Error("Closeout unavailable");
			const content = projection(
				pilot,
				source(pilot, saved.report, undefined, true),
			);
			const json = JSON.stringify(content);
			if (saved.body !== json || saved.digest !== hash(json))
				throw Error("Closeout changed");
			state.exported(saved.report, format, actor);
			if (format === "json")
				return { digest: saved.digest, body: JSON.stringify(content, null, 2) };
			return {
				digest: saved.digest,
				body: [
					"# Synthetic fixture pilot closeout",
					"",
					content.agreedCoverage,
					"",
					content.limitations,
					"",
					content.nextStep,
					"",
					"## Findings",
					"",
					...content.issues.map(
						(issue) => `- ${issue.target} · ${issue.status}. ${issue.expected}`,
					),
					"",
					"## Verified source and retest lineage",
					"",
					"```json",
					JSON.stringify(content, null, 2),
					"```",
					"",
				].join("\n"),
			};
		},
		summary(pilot: string) {
			const runs = db
				.prepare(
					"SELECT run,mode,target FROM i10_retest WHERE scope=? AND pilot=? ORDER BY rowid",
				)
				.all(scope, pilot);
			const report = closed(pilot)?.report;
			return {
				closed: typeof report === "string",
				report: typeof report === "string" ? report : null,
				runs,
			};
		},
	};
}
