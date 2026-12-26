import { DatabaseSync, backup } from "node:sqlite";
import { createHash } from "node:crypto";
import { mkdtempDisposableSync, readFileSync, copyFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { monitor } from "./monitor.js";
import type { Plan } from "./schedule.js";
import { fixture, type Fixture } from "../../packages/contracts/fixture.js";
import { fixtureUsage } from "../../packages/persistence/reservations.js";
import { localPrivateShare } from "../sharing/local.js";
import { fixturePilots } from "./pilot.js";
import { operatorState } from "./state.js";
import { day } from "./schedule.js";

type Ledgers = {
	operator: DatabaseSync;
	evidence: DatabaseSync;
	usage: DatabaseSync;
};
export function maintenance(
	{ operator, evidence, usage }: Ledgers,
	input: Fixture,
	actor: string,
	clock = Date.now,
) {
	const owner = fixture.parse(input);
	const scope = JSON.stringify([
		owner.tenantId,
		owner.projectId,
		owner.propertyId,
	]);
	const pilots = fixturePilots(operator, evidence, usage, owner, actor, {
		clock,
	});
	const share = localPrivateShare(
		evidence,
		owner,
		{
			environment: "local-fixture",
			sharingEnabled: () => false,
			authorizeOperator: (credential) =>
				credential === actor ? actor : undefined,
		},
		pilots.clock,
	);
	operator.exec(
		"CREATE TABLE IF NOT EXISTS i11_retention(scope TEXT PRIMARY KEY,next INTEGER NOT NULL) STRICT",
	);
	return () => {
		operator.exec("BEGIN IMMEDIATE");
		try {
			const now = pilots.observe();
			const due = Number(
				operator
					.prepare("SELECT next FROM i11_retention WHERE scope=?")
					.get(scope)?.next ?? 0,
			);
			// Commit the watermark last. A crash between databases repeats an idempotent purge.
			const result = now >= due ? share.purgeExpired(actor) : null;
			if (result)
				operator
					.prepare(
						"INSERT INTO i11_retention VALUES(?,?) ON CONFLICT(scope) DO UPDATE SET next=excluded.next",
					)
					.run(scope, now + day);
			operator.exec("COMMIT");
			return result;
		} catch (error) {
			operator.exec("ROLLBACK");
			throw error;
		}
	};
}

// Isolated, single-owner disposable copies only. No post-snapshot authority
// can be inferred from a backup. Withhold all publications and evidence.
function quarantineRestore(
	ledgers: Ledgers,
	input: Fixture,
	actor: string,
	clock = Date.now,
) {
	const owner = fixture.parse(input);
	const keys = [owner.tenantId, owner.projectId, owner.propertyId] as const;
	const scope = JSON.stringify(keys);
	const { operator, evidence, usage } = ledgers;
	for (const db of Object.values(ledgers)) {
		if (
			db.prepare("PRAGMA integrity_check").get()?.integrity_check !== "ok" ||
			db.prepare("PRAGMA foreign_key_check").get()
		)
			throw Error("Invalid backup");
	}
	const sweep = maintenance(ledgers, owner, actor, clock);
	const now = clock();
	operatorState(operator, owner);
	if (
		!operator.prepare("SELECT 1 FROM i09_clock WHERE scope=?").get(scope) ||
		operator.prepare("SELECT 1 FROM i09_clock WHERE scope<>?").get(scope)
	)
		throw Error("Wrong restore scope");
	operator.exec("BEGIN IMMEDIATE");
	try {
		operator
			.prepare(
				"UPDATE i09_pilot SET secret_ref=NULL,revoked=coalesce(revoked,?) WHERE scope=?",
			)
			.run(now, scope);
		operator
			.prepare(
				"UPDATE i06_job SET outcome='containment-failed',diagnostic='restore',finished=? WHERE scope=? AND finished IS NULL",
			)
			.run(now, scope);
		operator.prepare("DELETE FROM i11_retention WHERE scope=?").run(scope);
		operator.exec("COMMIT");
	} catch (error) {
		operator.exec("ROLLBACK");
		throw error;
	}
	evidence.exec("BEGIN IMMEDIATE");
	try {
		for (const table of [
			"i07_session",
			"i07_grant",
			"i05_revocation",
			"i05_report",
			"i04_artifact",
		]) {
			evidence
				.prepare(
					`DELETE FROM ${table} WHERE tenant=? AND project=? AND property=?`,
				)
				.run(...keys);
		}
		evidence
			.prepare(
				"UPDATE i04_attempt SET finished=?,outcome='containment-failed' WHERE tenant=? AND project=? AND property=? AND finished IS NULL",
			)
			.run(now, ...keys);
		evidence.exec("COMMIT");
	} catch (error) {
		evidence.exec("ROLLBACK");
		throw error;
	}
	sweep();
	// Never refund an interrupted host reservation. Unknown later usage still
	// prevents promotion of this copy to an execution ledger.
	return fixtureUsage(usage, now, 0);
}

// Caller quiesces all writers for the snapshot. No file path, executable
// database handle or credentials leave the disposable drill.
export async function recoveryDrill(
	source: Ledgers & { queue: DatabaseSync },
	plan: Plan,
	actor: string,
	afterSnapshot: () => void,
	clock = Date.now,
) {
	using directory = mkdtempDisposableSync(join(tmpdir(), "fixture-drill-"));
	const snapshotAt = clock();
	const digest = (path: string) =>
		createHash("sha256").update(readFileSync(path)).digest("hex");
	const manifest = new Map<string, string>();
	for (const name of ["operator", "evidence", "usage", "queue"] as const) {
		const db = source[name];
		const file = join(directory.path, name);
		await backup(db, file);
		manifest.set(name, digest(file));
	}
	afterSnapshot();
	const began = performance.now();
	function restore(name: keyof typeof source) {
		const original = join(directory.path, name);
		const copy = `${original}.copy`;
		copyFileSync(original, copy);
		if (digest(copy) !== manifest.get(name)) throw Error("Restore mismatch");
		const db = new DatabaseSync(copy);
		if (db.prepare("PRAGMA integrity_check").get()?.integrity_check !== "ok") {
			db.close();
			throw Error("Corrupt backup");
		}
		return db;
	}
	using operator = restore("operator");
	using evidence = restore("evidence");
	using usage = restore("usage");
	using queue = restore("queue");
	const now = clock();
	if (now < snapshotAt) throw Error("Clock rollback");
	const stale = queue
		.prepare("SELECT slot,fence,holder FROM i11_job WHERE state='running'")
		.get();
	const frozen = monitor(
		queue,
		plan,
		() => false,
		() => now,
	);
	frozen.pause();
	queue.exec(
		"UPDATE i11_notice SET state='quarantined' WHERE state='pending';UPDATE i11_attempt SET evidence=NULL",
	);
	const budget = quarantineRestore(
		{ operator, evidence, usage },
		plan.owner,
		actor,
		() => now,
	);
	// Reopen with permissive fixture authority to prove the durable stop and
	// fences survive adapter restart independently of the restore policy.
	const reopened = monitor(
		queue,
		plan,
		() => true,
		() => now,
	);
	const staleAccepted =
		stale &&
		typeof stale.slot === "string" &&
		typeof stale.fence === "number" &&
		typeof stale.holder === "string" &&
		reopened.complete(
			{ slot: stale.slot, fence: stale.fence, holder: stale.holder },
			"infra",
		);
	const violations = [
		staleAccepted,
		operator
			.prepare(
				"SELECT 1 FROM i09_pilot WHERE revoked IS NULL OR secret_ref IS NOT NULL",
			)
			.get(),
		operator.prepare("SELECT 1 FROM i06_job WHERE finished IS NULL").get(),
		evidence.prepare("SELECT 1 FROM i04_attempt WHERE finished IS NULL").get(),
		evidence
			.prepare(
				"SELECT 1 FROM i07_grant UNION ALL SELECT 1 FROM i05_report UNION ALL SELECT 1 FROM i04_artifact",
			)
			.get(),
		queue
			.prepare("SELECT 1 FROM i11_job WHERE state IN ('running','queued')")
			.get(),
		reopened.claim(),
		reopened.deliver(),
	];
	if (violations.some(Boolean)) throw Error("Recovery invariant failed");
	return {
		snapshotAt,
		manifest: Object.fromEntries(manifest),
		gapMs: now - snapshotAt,
		restoreMs: Math.ceil(performance.now() - began),
		budget,
		queue: frozen.status(),
	};
}
