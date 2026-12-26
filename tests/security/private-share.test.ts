import { randomUUID } from "node:crypto";
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { backup, DatabaseSync } from "node:sqlite";
import { expect, test } from "vitest";
import { localPrivateShare } from "../../apps/sharing/local.js";
import {
	evidenceStore,
	type Owner,
} from "../../packages/persistence/evidence.js";
import { reports } from "../../packages/persistence/report.js";
import { memory } from "../../packages/persistence/sqlite.js";
import { renderReport } from "../../packages/reports/render.js";
import { capture } from "../fixtures/evidence.js";

const owner = {
	tenantId: randomUUID(),
	projectId: randomUUID(),
	propertyId: randomUUID(),
};
const operator = Symbol("verified scoped operator");
const actor = "local-operator-1000";
const environment = "local-fixture";
const day = 86400000;

function setup(db: DatabaseSync, scope: Owner = owner, clock = Date.now) {
	const evidence = evidenceStore(db, scope, clock);
	const id = randomUUID();
	evidence.begin(id);
	evidence.finish(id, id, "verified", {
		...capture,
		caption: "PRIVATE-CANARY",
		screenshot: "PRIVATE-SCREENSHOT",
	});
	const store = reports(db, scope, clock);
	const draft = store.draft(id, false);
	const snapshot = store.approve(
		randomUUID(),
		id,
		draft.draft.revision,
		draft.digest,
		false,
		actor,
	);
	return { id, store, snapshot };
}
function session(response: Response) {
	expect(response.status).toBe(303);
	const header = response.headers.get("set-cookie") ?? "";
	expect(header).toContain("HttpOnly; Secure; SameSite=Strict");
	const value = header.match(/^av_private_fixture=([a-f0-9]{64});/)?.[1];
	if (!value) throw Error("Fixture session unavailable");
	return value;
}
const authorizeOperator = (credential: unknown, scope: Readonly<Owner>) =>
	credential === operator &&
	scope.tenantId === owner.tenantId &&
	scope.projectId === owner.projectId &&
	scope.propertyId === owner.propertyId
		? actor
		: undefined;

test("exact approved redacted snapshot parity, tenant and snapshot isolation, no payload logs", async () => {
	using db = memory();
	let enabled = true;
	let activeOperator = true;
	const policy = {
		environment,
		sharingEnabled: () => enabled,
		authorizeOperator: (credential: unknown, scope: Readonly<Owner>) =>
			activeOperator ? authorizeOperator(credential, scope) : undefined,
	};
	expect(() =>
		localPrivateShare(db, owner, { ...policy, environment: "hosted" }),
	).toThrow();
	const share = localPrivateShare(db, owner, policy);
	const { snapshot, store } = setup(db);
	const second = setup(db).snapshot;
	const other = localPrivateShare(
		db,
		{ ...owner, tenantId: randomUUID() },
		policy,
	);
	for (const credential of [
		undefined,
		"local-founder-1000",
		"local-operator-1000",
	]) {
		expect(() =>
			share.issue(credential, snapshot.id, snapshot.contentDigest),
		).toThrow();
	}
	expect(() => share.issue(operator, snapshot.id, "0".repeat(64))).toThrow();
	expect(() =>
		share.issue(operator, snapshot.id, snapshot.contentDigest, 15 * day),
	).toThrow();
	const grant = share.issue(operator, snapshot.id, snapshot.contentDigest);
	expect(grant.expires).toBe(snapshot.content.expiresAt);
	expect(other.exchange(grant.token).status).toBe(404);
	const exchanged = share.exchange(grant.token);
	expect(exchanged.headers.get("location")).toBe(
		`/share/snapshots/${snapshot.id}`,
	);
	const credential = session(exchanged);
	expect(share.exchange(grant.token).status).toBe(404);
	expect(other.view(credential, snapshot.id).status).toBe(404);
	expect(share.view(credential, second.id).status).toBe(404);
	expect(share.view(credential, "../artifacts/raw").status).toBe(404);
	const response = share.view(credential, snapshot.id);
	expect(response.status).toBe(200);
	expect(response.headers.get("cache-control")).toBe("private, no-store");
	expect(response.headers.get("x-robots-tag")).toMatch(/noindex/);
	expect(response.headers.get("referrer-policy")).toBe("no-referrer");
	const body = await response.text();
	expect(body).toBe(renderReport(store.read(snapshot.id, false), "html"));
	expect(body).not.toMatch(
		/PRIVATE-CANARY|PRIVATE-SCREENSHOT|<script|<img|<iframe/,
	);
	const records = ["i07_grant", "i07_session", "i07_event"].map((table) =>
		db.prepare(`SELECT * FROM ${table}`).all(),
	);
	for (const raw of [grant.token, credential])
		expect(JSON.stringify(records)).not.toContain(raw);
	expect(
		db
			.prepare(
				"SELECT name FROM sqlite_schema WHERE name IN ('i06_job','fixture_usage')",
			)
			.all(),
	).toEqual([]);

	enabled = false;
	expect(share.view(credential, snapshot.id).status).toBe(404);
	expect(() =>
		share.issue(operator, snapshot.id, snapshot.contentDigest),
	).toThrow();
	enabled = true;
	activeOperator = false;
	expect(() => share.revoke(operator, grant.id)).toThrow();
	activeOperator = true;
	expect(share.revoke(operator, grant.id)).toBe(true);
	expect(share.view(credential, snapshot.id).status).toBe(404);
	expect(share.revoke(operator, grant.id)).toBe(false);
	expect(
		db.prepare("SELECT actor,event FROM i07_event ORDER BY rowid").all(),
	).toEqual([
		{ actor, event: "issued" },
		{ actor: "fixture-bearer", event: "exchanged" },
		{ actor, event: "revoked" },
	]);
});

test("report revocation, evidence loss, expiry, and scoped physical purge fail closed", () => {
	using db = memory();
	let now = Date.now();
	const clock = () => now;
	const policy = { environment, sharingEnabled: () => true, authorizeOperator };
	const share = localPrivateShare(db, owner, policy, clock);
	const original = setup(db, owner, clock);
	const grant = share.issue(
		operator,
		original.snapshot.id,
		original.snapshot.contentDigest,
	);
	const credential = session(share.exchange(grant.token));
	const directRevocation = setup(db, owner, clock);
	const revoked = share.issue(
		operator,
		directRevocation.snapshot.id,
		directRevocation.snapshot.contentDigest,
	);
	const revokedSession = session(share.exchange(revoked.token));
	directRevocation.store.revoke(directRevocation.snapshot.id, actor);
	expect(share.view(revokedSession, directRevocation.snapshot.id).status).toBe(
		404,
	);
	const missing = setup(db, owner, clock);
	const missingGrant = share.issue(
		operator,
		missing.snapshot.id,
		missing.snapshot.contentDigest,
	);
	const missingSession = session(share.exchange(missingGrant.token));
	db.prepare("DELETE FROM i04_artifact WHERE attempt=?").run(missing.id);
	expect(share.view(missingSession, missing.snapshot.id).status).toBe(404);
	const short = share.issue(
		operator,
		original.snapshot.id,
		original.snapshot.contentDigest,
		1000,
	);
	now += 1000;
	expect(share.exchange(short.token).status).toBe(404);
	now += 15 * 60000;
	expect(share.view(credential, original.snapshot.id).status).toBe(404);
	expect(() => share.purgeExpired("local-founder-1000")).toThrow();
	expect(share.purgeExpired(operator)).toMatchObject({
		snapshots: 0,
		artifacts: 0,
	});
	const other = { ...owner, propertyId: randomUUID() };
	setup(db, other, clock);
	now = original.snapshot.content.expiresAt;
	expect(share.purgeExpired(operator)).toMatchObject({
		snapshots: 3,
		artifacts: 2,
		grants: 3,
	});
	expect(share.purgeExpired(operator)).toEqual({
		snapshots: 0,
		artifacts: 0,
		grants: 0,
		sessions: 0,
	});
	expect(
		db
			.prepare("SELECT count(*) AS n FROM i04_artifact WHERE property=?")
			.get(other.propertyId)?.n,
	).toBe(1);
	expect(() => original.store.read(original.snapshot.id, false)).toThrow();
});

test("restoring an older fixture database does not reactivate its delivery credentials", async () => {
	const dir = mkdtempSync(join(tmpdir(), "i07-restore-"));
	try {
		using db = new DatabaseSync(join(dir, "live.sqlite"));
		const { snapshot } = setup(db);
		const policy = {
			environment,
			sharingEnabled: () => true,
			authorizeOperator,
		};
		const original = localPrivateShare(db, owner, policy);
		const used = original.issue(operator, snapshot.id, snapshot.contentDigest);
		const credential = session(original.exchange(used.token));
		const unused = original.issue(
			operator,
			snapshot.id,
			snapshot.contentDigest,
		);
		const file = join(dir, "backup.sqlite");
		await backup(db, file);
		original.revoke(operator, used.id);
		original.revoke(operator, unused.id);
		using restored = new DatabaseSync(file);
		const adapter = localPrivateShare(restored, owner, policy);
		expect(adapter.view(credential, snapshot.id).status).toBe(404);
		expect(adapter.exchange(unused.token).status).toBe(404);
	} finally {
		rmSync(dir, { force: true, recursive: true });
	}
});

test("redemption rolls back on journal failure and overlapping requests consume once", async () => {
	using db = memory();
	const { snapshot } = setup(db);
	const share = localPrivateShare(db, owner, {
		environment,
		sharingEnabled: () => true,
		authorizeOperator,
	});
	const grant = share.issue(operator, snapshot.id, snapshot.contentDigest);
	db.exec(
		"CREATE TRIGGER test_journal_failure BEFORE INSERT ON i07_event WHEN NEW.event='exchanged' BEGIN SELECT raise(ABORT,'fixture'); END;",
	);
	expect(share.exchange(grant.token).status).toBe(404);
	expect(
		db.prepare("SELECT exchanged FROM i07_grant").get()?.exchanged,
	).toBeNull();
	expect(db.prepare("SELECT count(*) AS n FROM i07_session").get()?.n).toBe(0);
	db.exec("DROP TRIGGER test_journal_failure");
	const results = await Promise.all(
		[1, 2].map(async () => {
			await Promise.resolve();
			return share.exchange(grant.token);
		}),
	);
	expect(results.map((result) => result.status).sort()).toEqual([303, 404]);
	expect(db.prepare("SELECT count(*) AS n FROM i07_session").get()?.n).toBe(1);
});

test("observed clock rollback cannot reopen expired delivery and retired instances deny access", () => {
	using db = memory();
	const start = Date.now();
	let now = start;
	const clock = () => now;
	const { snapshot } = setup(db, owner, clock);
	const share = localPrivateShare(
		db,
		owner,
		{ environment, sharingEnabled: () => true, authorizeOperator },
		clock,
	);
	const old = share.issue(operator, snapshot.id, snapshot.contentDigest, 2000);
	const fresh = share.issue(operator, snapshot.id, snapshot.contentDigest);
	now += 1500;
	expect(share.exchange(old.token).status).toBe(404);
	now += 500;
	expect(share.exchange(old.token).status).toBe(404);
	now = start;
	expect(share.exchange(old.token).status).toBe(404);
	const credential = session(share.exchange(fresh.token));
	share.retire();
	expect(share.view(credential, snapshot.id).status).toBe(404);
	expect(() =>
		share.issue(operator, snapshot.id, snapshot.contentDigest),
	).toThrow();
});
