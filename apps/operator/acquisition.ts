import type { DatabaseSync } from "node:sqlite";
import { z } from "zod";
import type { Fixture } from "../../packages/contracts/fixture.js";
import { reports } from "../../packages/persistence/report.js";
import { localPrivateShare } from "../sharing/local.js";
import type { operatorState } from "./state.js";

const id = z.uuidv4();
const source = z.string().regex(/^[a-z0-9-]{1,40}$/);
export const workflowActions = [
	z.strictObject({ action: z.literal("acquisition-open"), key: id, source }),
	z.strictObject({
		action: z.literal("acquisition-prepare"),
		key: id,
		report: id.nullable(),
	}),
	z.strictObject({ action: z.literal("acquisition-rehearse"), key: id }),
	z.strictObject({ action: z.literal("acquisition-revoke"), key: id }),
	z.strictObject({ action: z.literal("acquisition-suppress"), source }),
] as const;
const action = z.discriminatedUnion("action", workflowActions);
type Entry = {
	id: string;
	source: string;
	status: string;
	snapshot: string | null;
	digest: string | null;
	previewed: number | null;
};
const host = "fixture.invalid";
const packetVersion = "fixture-rehearsal-v1";
const reviewPolicy = "i08-dry-run-v1";
const draftText =
	"Synthetic rehearsal for Fixture Reviewer. An offline fixture report contains at least one operator-confirmed finding within its sampled coverage. Its coverage is limited to the approved synthetic fixture. This is a rehearsal only; no recipient was contacted and no live service or commercial outcome is implied.";

export function acquisition(
	db: DatabaseSync,
	evidence: DatabaseSync,
	owner: Fixture,
	state: ReturnType<typeof operatorState>,
	actor: string,
) {
	const scope = JSON.stringify([
		owner.tenantId,
		owner.projectId,
		owner.propertyId,
	]);
	const report = reports(evidence, owner);
	const authority = Symbol();
	let active = true;
	const delivery = localPrivateShare(evidence, owner, {
		environment: "local-fixture",
		sharingEnabled: () => active,
		authorizeOperator: (credential) =>
			credential === authority ? actor : undefined,
	});
	db.exec(`CREATE TABLE IF NOT EXISTS i08_case (
   scope TEXT NOT NULL,id TEXT NOT NULL,source TEXT NOT NULL,status TEXT NOT NULL,
   snapshot TEXT,digest TEXT,previewed INTEGER,PRIMARY KEY(scope,id),UNIQUE(scope,source)
  ) STRICT;
  CREATE TABLE IF NOT EXISTS i08_suppression (
   scope TEXT NOT NULL,host TEXT NOT NULL,source TEXT NOT NULL,actor TEXT NOT NULL,at INTEGER NOT NULL,
   PRIMARY KEY(scope,host)
  ) STRICT;
  CREATE TABLE IF NOT EXISTS i08_event (
   scope TEXT NOT NULL,case_id TEXT NOT NULL,actor TEXT NOT NULL,at INTEGER NOT NULL,
   event TEXT NOT NULL,message_version TEXT,PRIMARY KEY(scope,case_id,event)
  ) STRICT;`);
	const suppressed = () =>
		!!db
			.prepare("SELECT 1 FROM i08_suppression WHERE scope=? AND host=?")
			.get(scope, host);
	const sources = () => {
		const catalog = state.prospects();
		return catalog.sources.filter(
			(row) => !catalog.withdrawn.includes(row.source.id),
		);
	};
	const eligible = (value: string) =>
		!suppressed() && sources().some((row) => row.source.id === value);
	const lookup = (key: string) =>
		db
			.prepare(
				"SELECT id,source,status,snapshot,digest,previewed FROM i08_case WHERE scope=? AND id=?",
			)
			.get(scope, key) as Entry | undefined;
	function verified(snapshot: string) {
		const approved = report.read(snapshot, false);
		if (
			!state.ownsAudit(approved.content.audit) ||
			approved.content.outcome !== "verified" ||
			!approved.content.sourceEvidence.length
		)
			throw Error("Fixture evidence unavailable");
		return approved;
	}
	function current(entry: Entry) {
		if (
			!eligible(entry.source) ||
			!["draft", "rehearsed"].includes(entry.status) ||
			!entry.snapshot
		)
			throw Error("Rehearsal unavailable");
		const approvedDraft = db
			.prepare(
				"SELECT message_version FROM i08_event WHERE scope=? AND case_id=? AND event='draft'",
			)
			.get(scope, entry.id);
		if (approvedDraft?.message_version !== packetVersion)
			throw Error("Rehearsal unavailable");
		const approved = verified(entry.snapshot);
		if (
			!approved.content.issues.length ||
			approved.contentDigest !== entry.digest
		)
			throw Error("Rehearsal unavailable");
		return approved;
	}
	function record(key: string, event: string, version: string | null = null) {
		db.prepare(
			"INSERT INTO i08_event VALUES(?,?,?,?,?,?) ON CONFLICT(scope,case_id,event) DO NOTHING",
		).run(scope, key, actor, Date.now(), event, version);
	}
	function transaction<T>(callback: () => T) {
		db.exec("BEGIN IMMEDIATE");
		try {
			const result = callback();
			db.exec("COMMIT");
			return result;
		} catch (error) {
			db.exec("ROLLBACK");
			throw error;
		}
	}
	return {
		summary() {
			const cases = db
				.prepare(
					"SELECT id,source,status,snapshot,digest,previewed FROM i08_case WHERE scope=? ORDER BY rowid DESC LIMIT 100",
				)
				.all(scope) as Entry[];
			const history = db
				.prepare(
					"SELECT case_id AS id,at,event,message_version AS version FROM i08_event WHERE scope=? ORDER BY rowid DESC LIMIT 100",
				)
				.all(scope);
			return {
				suppressed: suppressed(),
				sources: sources().map((row) => ({
					id: row.source.id,
					company: row.company,
				})),
				basis:
					"Manual synthetic source. Offline fixture only. No contact permission.",
				cases: cases.map((entry) => {
					let available = false;
					try {
						current(entry);
						available = true;
					} catch {
						/* No stale draft is shown. */
					}
					return {
						id: entry.id,
						source: entry.source,
						status: entry.status,
						available,
						previewed: entry.previewed,
						draft: available ? draftText : null,
						version: available ? packetVersion : null,
					};
				}),
				history,
			};
		},
		action(input: unknown) {
			const request = action.parse(input);
			if (!active) throw Error("Workspace unavailable");
			return transaction(() => {
				if (request.action === "acquisition-suppress") {
					if (
						!state
							.prospects()
							.sources.some((row) => row.source.id === request.source)
					)
						throw Error("Source unavailable");
					db.prepare(
						"INSERT INTO i08_suppression VALUES(?,?,?,?,?) ON CONFLICT(scope,host) DO NOTHING",
					).run(scope, host, request.source, actor, Date.now());
					record(host, "suppressed");
					return { ok: true };
				}
				const entry = lookup(request.key);
				if (request.action === "acquisition-open") {
					if (entry) {
						if (entry.source !== request.source)
							throw Error("Conflicting rehearsal id");
						return { id: entry.id };
					}
					if (!eligible(request.source)) throw Error("Source unavailable");
					const prior = db
						.prepare("SELECT id FROM i08_case WHERE scope=? AND source=?")
						.get(scope, request.source);
					if (prior) return { id: prior.id };
					db.prepare(
						"INSERT INTO i08_case(scope,id,source,status) VALUES(?,?,?,'review')",
					).run(scope, request.key, request.source);
					record(request.key, "source-reviewed", reviewPolicy);
					return { id: request.key };
				}
				if (!entry) throw Error("Rehearsal unavailable");
				if (request.action === "acquisition-revoke") {
					db.prepare(
						"UPDATE i08_case SET status='revoked' WHERE scope=? AND id=?",
					).run(scope, entry.id);
					record(entry.id, "revoked");
					return { ok: true };
				}
				if (!eligible(entry.source)) throw Error("Source unavailable");
				if (request.action === "acquisition-prepare") {
					if (entry.status !== "review")
						throw Error("Source review already decided");
					const snapshot = request.report ? verified(request.report) : null;
					const status = snapshot?.content.issues.length
						? "draft"
						: "abstained";
					db.prepare(
						"UPDATE i08_case SET status=?,snapshot=?,digest=? WHERE scope=? AND id=?",
					).run(
						status,
						snapshot?.id ?? null,
						snapshot?.contentDigest ?? null,
						scope,
						entry.id,
					);
					record(entry.id, status, status === "draft" ? packetVersion : null);
					return { status };
				}
				current(entry);
				if (entry.previewed === null)
					throw Error("Render recipient preview first");
				db.prepare(
					"UPDATE i08_case SET status='rehearsed' WHERE scope=? AND id=?",
				).run(scope, entry.id);
				record(entry.id, "rehearsed", packetVersion);
				return { ok: true };
			});
		},
		assertPreviewAvailable(key: string) {
			const entry = lookup(key);
			if (!active || !entry) throw Error("Preview unavailable");
			current(entry);
		},

		preview(key: string) {
			if (!active) throw Error("Workspace unavailable");
			return transaction(() => {
				const entry = lookup(id.parse(key));
				if (!entry) throw Error("Rehearsal unavailable");
				const approved = current(entry);
				const grant = delivery.issue(
					authority,
					approved.id,
					approved.contentDigest,
				);
				let preview: Response;
				let revoked: boolean;
				try {
					const exchanged = delivery.exchange(grant.token);
					const token = /^av_private_fixture=([a-f0-9]{64});/.exec(
						exchanged.headers.get("set-cookie") ?? "",
					)?.[1];
					if (!token || exchanged.status !== 303)
						throw Error("Preview unavailable");
					preview = delivery.view(token, approved.id);
					if (!preview.ok) throw Error("Preview unavailable");
				} finally {
					revoked = delivery.revoke(authority, grant.id);
				}
				if (!revoked) throw Error("Preview unavailable");
				db.prepare(
					"UPDATE i08_case SET previewed=coalesce(previewed,?) WHERE scope=? AND id=?",
				).run(Date.now(), scope, entry.id);
				record(entry.id, "preview-rendered", packetVersion);
				return preview;
			});
		},
		stop() {
			active = false;
			delivery.retire();
		},
	};
}
