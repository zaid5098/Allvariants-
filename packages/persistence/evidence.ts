import { createHash } from "node:crypto";
import type { DatabaseSync } from "node:sqlite";
import { findings } from "../checks/confirmation.js";
import { inspect } from "../checks/website.js";
import {
	attemptOutcome,
	fixtureDiagnostic,
	fixtureEvidence,
	fixtureTargets,
	reviewDecision,
} from "../contracts/evidence.js";
import type { Fixture } from "../contracts/fixture.js";

export type Owner = Pick<Fixture, "tenantId" | "projectId" | "propertyId">;
type Target = (typeof fixtureTargets)[number];
type Decision = ReturnType<typeof reviewDecision.parse>;
type Attempt = {
	id: string;
	revision: number;
	started: number;
	finished: number | null;
	outcome: string | null;
	diagnostic: string | null;
};
export const evidenceRetentionMs = 7 * 86400000;
const reasonCodes = {
	confirm: ["fixture-expectation-checked"],
	dismiss: ["expected-behavior", "insufficient-corroboration"],
	revoke: ["evidence-corrected"],
};
export function requireId(value: string) {
	if (
		!/^[a-f0-9]{8}-[a-f0-9]{4}-4[a-f0-9]{3}-[89ab][a-f0-9]{3}-[a-f0-9]{12}$/.test(
			value,
		)
	)
		throw Error("Invalid identifier");
}
const digest = (body: string) =>
	createHash("sha256").update(body).digest("hex");

export function evidenceStore(
	db: DatabaseSync,
	owner: Owner,
	clock = Date.now,
) {
	const keys = [owner.tenantId, owner.projectId, owner.propertyId] as const;
	keys.forEach(requireId);
	db.exec(`PRAGMA foreign_keys=ON; PRAGMA busy_timeout=2000;
 CREATE TABLE IF NOT EXISTS i04_attempt (
 tenant TEXT NOT NULL, project TEXT NOT NULL, property TEXT NOT NULL,
 audit TEXT NOT NULL, id TEXT NOT NULL, revision INTEGER NOT NULL CHECK(revision IN (1,2)),
 started INTEGER NOT NULL, finished INTEGER, outcome TEXT, diagnostic TEXT,
 PRIMARY KEY(tenant,project,property,id), UNIQUE(tenant,project,property,audit,revision)
 ) STRICT;
 CREATE TABLE IF NOT EXISTS i09_pilot_audit (
 tenant TEXT NOT NULL, project TEXT NOT NULL, property TEXT NOT NULL, audit TEXT NOT NULL,
 PRIMARY KEY(tenant,project,property,audit),
 FOREIGN KEY(tenant,project,property,audit) REFERENCES i04_attempt(tenant,project,property,id)
 ) STRICT;
 CREATE TRIGGER IF NOT EXISTS i04_attempt_terminal BEFORE UPDATE ON i04_attempt
 WHEN OLD.finished IS NOT NULL BEGIN SELECT raise(ABORT,'Immutable attempt'); END;
 CREATE TABLE IF NOT EXISTS i04_artifact (
 tenant TEXT NOT NULL, project TEXT NOT NULL, property TEXT NOT NULL,
 attempt TEXT NOT NULL, body TEXT NOT NULL, sha256 TEXT NOT NULL, bytes INTEGER NOT NULL,
 PRIMARY KEY(tenant,project,property,attempt),
 FOREIGN KEY(tenant,project,property,attempt) REFERENCES i04_attempt(tenant,project,property,id)
 ) STRICT;
 CREATE TRIGGER IF NOT EXISTS i04_artifact_immutable BEFORE UPDATE ON i04_artifact
 BEGIN SELECT raise(ABORT,'Immutable evidence'); END;
 CREATE TABLE IF NOT EXISTS i04_review (
 tenant TEXT NOT NULL, project TEXT NOT NULL, property TEXT NOT NULL,
 attempt TEXT NOT NULL, target TEXT NOT NULL, sequence INTEGER NOT NULL,
 actor TEXT NOT NULL, reviewed INTEGER NOT NULL, decision TEXT NOT NULL,
 reason TEXT NOT NULL, manifest_refs TEXT NOT NULL,
 PRIMARY KEY(tenant,project,property,attempt,target,sequence),
 FOREIGN KEY(tenant,project,property,attempt) REFERENCES i04_attempt(tenant,project,property,id)
 ) STRICT;
 CREATE TRIGGER IF NOT EXISTS i04_review_immutable BEFORE UPDATE ON i04_review
 BEGIN SELECT raise(ABORT,'Immutable review'); END;`);
	function transaction<T>(run: () => T): T {
		db.exec("BEGIN IMMEDIATE");
		try {
			const result = run();
			db.exec("COMMIT");
			return result;
		} catch (error) {
			db.exec("ROLLBACK");
			throw error;
		}
	}
	const attempts = (audit: string) =>
		db
			.prepare(`SELECT id,revision,started,finished,outcome,diagnostic FROM i04_attempt
 WHERE tenant=? AND project=? AND property=? AND audit=? ORDER BY revision`)
			.all(...keys, audit) as Attempt[];
	function artifact(audit: string, attempt: Attempt) {
		const row = db
			.prepare(
				"SELECT body,sha256,bytes FROM i04_artifact WHERE tenant=? AND project=? AND property=? AND attempt=?",
			)
			.get(...keys, attempt.id);
		if (
			!row ||
			typeof row.body !== "string" ||
			Buffer.byteLength(row.body) !== row.bytes ||
			digest(row.body) !== row.sha256
		)
			throw Error("Missing or corrupt evidence");
		const stored = JSON.parse(row.body);
		if (
			stored.schemaVersion !== 1 ||
			stored.visibility !== "private-fixture" ||
			stored.redaction !== "allowlist-v1" ||
			stored.mediaType !== "application/json" ||
			stored.audit !== audit ||
			stored.attempt !== attempt.id ||
			stored.revision !== attempt.revision ||
			stored.capturedAt !== attempt.finished ||
			stored.expiresAt !== stored.capturedAt + evidenceRetentionMs ||
			JSON.stringify(stored.owner) !== JSON.stringify(keys) ||
			clock() >= stored.expiresAt
		)
			throw Error("Invalid or expired evidence");
		const { capture } = stored;
		const manifest = {
			schemaVersion: 1,
			visibility: "private-fixture",
			redaction: "allowlist-v1",
			mediaType: "application/json",
			owner: keys,
			audit,
			attempt: attempt.id,
			revision: attempt.revision,
			capturedAt: attempt.finished,
			expiresAt: stored.expiresAt,
		};
		return {
			capture: fixtureEvidence.strict().parse(capture),
			manifest: { ...manifest, sha256: row.sha256, bytes: row.bytes },
		};
	}
	function view(audit: string) {
		requireId(audit);
		const rows = attempts(audit);
		if (!rows.length) throw Error("Audit unavailable");
		const artifacts = rows.map((row) =>
			row.outcome === "verified" ? artifact(audit, row) : null,
		);
		const first = artifacts[0]?.capture;
		const repeat = artifacts[1]?.capture;
		const latest = rows.at(-1);
		const revision = latest?.revision;
		const refs = artifacts.flatMap((item) =>
			item ? [item.manifest.sha256] : [],
		);
		const entries = first
			? findings(first, repeat).map((finding) => {
					const history = db
						.prepare(`SELECT sequence,actor,reviewed,decision,reason,manifest_refs FROM i04_review
 WHERE tenant=? AND project=? AND property=? AND attempt=? AND target=? ORDER BY sequence`)
						.all(...keys, latest?.id ?? "", finding.target);
					const review = history.at(-1);
					let state =
						rows.length === 2 && !repeat
							? latest?.outcome === "denied" || latest?.outcome === "expired"
								? "blocked"
								: "inconclusive"
							: finding.state;
					if (review && review.manifest_refs !== JSON.stringify(refs))
						throw Error("Review evidence changed");
					if (review?.decision === "confirm" && state === "reviewable")
						state = "confirmed";
					else if (review?.decision === "dismiss") state = "rejected";
					else if (review?.decision === "revoke") state = "superseded";
					return {
						...finding,
						state,
						review,
						confidence: state === "confirmed" ? "high" : finding.confidence,
						severity: state === "confirmed" ? "S3" : "O",
						severityReason:
							state === "confirmed"
								? "localized-fixture-degradation"
								: "unconfirmed",
						attemptRefs: rows.map((row) => row.id),
						evidenceRefs: refs,
					};
				})
			: [];
		const coverage = artifacts.map((item) =>
			item
				? inspect(
						item.capture.observation,
						new Map(Object.entries(item.capture.responses)),
					)
				: null,
		);
		const reviews = db
			.prepare(`SELECT a.revision,r.target,r.sequence,r.actor,r.reviewed,r.decision,r.reason
 FROM i04_review r JOIN i04_attempt a ON a.tenant=r.tenant AND a.project=r.project AND a.property=r.property AND a.id=r.attempt
 WHERE r.tenant=? AND r.project=? AND r.property=? AND a.audit=? ORDER BY a.revision,r.target,r.sequence`)
			.all(...keys, audit);
		return {
			audit,
			revision,
			attempts: rows,
			artifacts,
			coverage,
			reviews,
			findings: entries,
		};
	}
	return {
		begin(
			id: string,
			repeatOf?: string,
			pilot: boolean | "corroborate" = false,
		) {
			requireId(id);
			const audit = repeatOf ?? id;
			requireId(audit);
			return transaction(() => {
				const rows = attempts(audit);
				const scoped = !!db
					.prepare(
						"SELECT 1 FROM i09_pilot_audit WHERE tenant=? AND project=? AND property=? AND audit=?",
					)
					.get(...keys, audit);
				if (repeatOf) {
					if (
						pilot === true ||
						scoped !== (pilot === "corroborate") ||
						rows.length !== 1 ||
						rows[0]?.outcome !== "verified"
					)
						throw Error("Repeat unavailable");
					const original = artifact(audit, rows[0]).capture;
					if (
						!findings(original).some(
							(item) => item.state === "candidate" && item.check !== "UI-02",
						)
					)
						throw Error("No repeatable candidate");
				} else {
					if (pilot === "corroborate") throw Error("Pilot baseline required");
					if (rows.length) throw Error("Audit already exists");
				}
				db.prepare(
					"INSERT INTO i04_attempt(tenant,project,property,audit,id,revision,started) VALUES(?,?,?,?,?,?,?)",
				).run(...keys, audit, id, repeatOf ? 2 : 1, clock());
				if (pilot === true && !repeatOf)
					db.prepare("INSERT INTO i09_pilot_audit VALUES(?,?,?,?)").run(
						...keys,
						audit,
					);
				return audit;
			});
		},
		finish(
			audit: string,
			id: string,
			result: string,
			input?: unknown,
			diagnostic?: string,
		) {
			requireId(audit);
			requireId(id);
			const outcome = attemptOutcome.parse(result);
			const capture =
				outcome === "verified" ? fixtureEvidence.parse(input) : null;
			transaction(() => {
				const row = attempts(audit).find((item) => item.id === id);
				const finished = clock();
				if (!row || row.finished !== null || finished < row.started)
					throw Error("Invalid attempt completion");
				if (capture) {
					const body = JSON.stringify({
						schemaVersion: 1,
						visibility: "private-fixture",
						redaction: "allowlist-v1",
						mediaType: "application/json",
						owner: keys,
						audit,
						attempt: id,
						revision: row.revision,
						capturedAt: finished,
						expiresAt: finished + evidenceRetentionMs,
						capture,
					});
					db.prepare("INSERT INTO i04_artifact VALUES(?,?,?,?,?,?,?)").run(
						...keys,
						id,
						body,
						digest(body),
						Buffer.byteLength(body),
					);
				}
				db.prepare(
					"UPDATE i04_attempt SET finished=?,outcome=?,diagnostic=? WHERE tenant=? AND project=? AND property=? AND id=? AND finished IS NULL",
				).run(
					finished,
					outcome,
					fixtureDiagnostic.safeParse(diagnostic).data ?? null,
					...keys,
					id,
				);
			});
		},
		read(audit: string) {
			return transaction(() => view(audit));
		},
		withRead<T>(audit: string, use: (record: ReturnType<typeof view>) => T) {
			return transaction(() => use(view(audit)));
		},
		review(
			audit: string,
			revision: number,
			target: Target,
			sequence: number,
			decision: Decision,
			actor: string,
			reason: string,
		) {
			if (
				!fixtureTargets.includes(target) ||
				!/^local-operator-\d{1,10}$/.test(actor) ||
				!Number.isSafeInteger(sequence) ||
				sequence < 0
			)
				throw Error("Invalid review");
			reviewDecision.parse(decision);
			if (decision === "revoke") throw Error("Use revocation operation");
			return transaction(() => {
				const current = view(audit);
				const entry = current.findings.find((item) => item.target === target);
				const attempt = current.attempts.at(-1);
				if (
					!entry ||
					!attempt?.finished ||
					current.revision !== revision ||
					(entry.review?.sequence ?? 0) !== sequence
				)
					throw Error("Stale or missing review evidence");
				if (
					(decision === "confirm" && entry.state !== "reviewable") ||
					(decision === "dismiss" &&
						![
							"candidate",
							"reviewable",
							"intermittent",
							"observation",
						].includes(entry.state))
				)
					throw Error("Review transition denied");
				if (!reasonCodes[decision].includes(reason))
					throw Error("Review reason required");
				db.prepare("INSERT INTO i04_review VALUES(?,?,?,?,?,?,?,?,?,?,?)").run(
					...keys,
					attempt.id,
					target,
					sequence + 1,
					actor,
					clock(),
					decision,
					reason,
					JSON.stringify(entry.evidenceRefs),
				);
				return view(audit);
			});
		},
		revoke(
			audit: string,
			revision: number,
			target: Target,
			sequence: number,
			actor: string,
			reason: string,
		) {
			requireId(audit);
			if (
				!fixtureTargets.includes(target) ||
				!/^local-operator-\d{1,10}$/.test(actor) ||
				!Number.isSafeInteger(sequence) ||
				sequence < 1 ||
				reason !== "evidence-corrected"
			)
				throw Error("Invalid revocation");
			return transaction(() => {
				const current = attempts(audit).at(-1);
				if (!current || current.revision !== revision)
					throw Error("Stale revocation");
				const approval = db
					.prepare(`SELECT sequence,decision,manifest_refs FROM i04_review
            WHERE tenant=? AND project=? AND property=? AND attempt=? AND target=? ORDER BY sequence DESC LIMIT 1`)
					.get(...keys, current.id, target);
				if (
					approval?.decision !== "confirm" ||
					approval.sequence !== sequence ||
					typeof approval.manifest_refs !== "string"
				)
					throw Error("Approval unavailable");
				db.prepare("INSERT INTO i04_review VALUES(?,?,?,?,?,?,?,?,?,?,?)").run(
					...keys,
					current.id,
					target,
					sequence + 1,
					actor,
					clock(),
					"revoke",
					reason,
					approval.manifest_refs,
				);
				return {
					audit,
					revision,
					target,
					sequence: sequence + 1,
					state: "superseded",
				};
			});
		},
	};
}
