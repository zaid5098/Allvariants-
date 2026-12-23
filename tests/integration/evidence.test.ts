import { randomUUID } from "node:crypto";
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { DatabaseSync } from "node:sqlite";
import { expect, test } from "vitest";
import { fixtureEvidence } from "../../packages/contracts/evidence.js";
import { evidenceStore } from "../../packages/persistence/evidence.js";
import { memory } from "../../packages/persistence/sqlite.js";

const owner = {
	tenantId: randomUUID(),
	projectId: randomUUID(),
	propertyId: randomUUID(),
};
const actor = "local-operator-1000";
const capture = fixtureEvidence.parse({
	observation: {
		routes: [
			[200, "/healthy", false, false],
			[404, "/missing", false, false],
			[200, "/landing", true, false],
			[403, "/challenge", false, true],
			["timeout"],
		],
		images: ["loaded", "error"],
		layout: [
			["clear", "covered", "hidden"],
			["clear", "covered", "hidden"],
		],
		excluded: true,
		actionSkipped: true,
	},
	responses: {
		"/healthy": 200,
		"/missing": 404,
		"/expected": 302,
		"/landing": 200,
		"/challenge": 403,
		"/image": 200,
		"/missing-image": 404,
	},
	configuration: "a".repeat(64),
	image: "b".repeat(64),
	fixture: "c".repeat(64),
	policy: "i03-v1",
	browser: "Chromium Headless Shell 156.0.8078.79",
	viewport: [800, 600],
});
function initial(store: ReturnType<typeof evidenceStore>) {
	const id = randomUUID();
	store.begin(id);
	store.finish(id, id, "verified", capture);
	return id;
}
function reproduce(
	store: ReturnType<typeof evidenceStore>,
	id: string,
	body: unknown = capture,
) {
	const other = randomUUID();
	store.begin(other, id);
	store.finish(id, other, "verified", body);
	return other;
}

test("durable evidence and operator decisions survive independent connections", () => {
	const dir = mkdtempSync(join(tmpdir(), "i04-test-"));
	try {
		let id: string;
		{
			using db = new DatabaseSync(join(dir, "test.sqlite"));
			const store = evidenceStore(db, owner);
			id = initial(store);
			store.review(id, 1, "/missing", 0, "dismiss", actor, "expected-behavior");
			expect(store.read(id).findings[0]?.state).toBe("rejected");
			reproduce(store, id);
		}
		using db = new DatabaseSync(join(dir, "test.sqlite"));
		const store = evidenceStore(db, owner);
		expect(store.read(id).findings.map((x) => x.state)).toEqual([
			"reviewable",
			"reviewable",
			"observation",
		]);
		expect(() =>
			store.review(
				id,
				1,
				"/missing",
				1,
				"confirm",
				actor,
				"fixture-expectation-checked",
			),
		).toThrow();
		expect(() =>
			store.review(
				id,
				2,
				"defective",
				0,
				"confirm",
				actor,
				"fixture-expectation-checked",
			),
		).toThrow();
		const reviewed = store.review(
			id,
			2,
			"/missing",
			0,
			"confirm",
			actor,
			"fixture-expectation-checked",
		);
		expect(reviewed.findings[0]).toMatchObject({
			state: "confirmed",
			severity: "S3",
			confidence: "high",
			relevance: null,
			diagnosis: "unknown",
		});
		expect(() =>
			store.revoke(id, 2, "/missing", 0, actor, "evidence-corrected"),
		).toThrow();
		expect(
			store.revoke(id, 2, "/missing", 1, actor, "evidence-corrected").state,
		).toBe("superseded");
	} finally {
		rmSync(dir, { recursive: true, force: true });
	}
});
test("tenant, project and property all isolate attempts and reviews", () => {
	using db = memory();
	const id = initial(evidenceStore(db, owner));
	for (const key of Object.keys(owner)) {
		const other = evidenceStore(db, { ...owner, [key]: randomUUID() });
		expect(() => other.read(id)).toThrow();
		expect(() => other.begin(randomUUID(), id)).toThrow();
		expect(() =>
			other.review(id, 1, "/missing", 0, "dismiss", actor, "expected-behavior"),
		).toThrow();
		expect(() => other.finish(id, id, "verified", capture)).toThrow();
	}
});
test.each(["deleted", "corrupt", "expired"])(
	"deny approval when evidence is %s",
	(condition) => {
		using db = memory();
		let clock = Date.now();
		const store = evidenceStore(db, owner, () => clock);
		const id = initial(store);
		reproduce(store, id);
		if (condition === "deleted")
			db.prepare("DELETE FROM i04_artifact WHERE attempt=?").run(id);
		if (condition === "corrupt") {
			expect(() =>
				db.prepare("UPDATE i04_artifact SET body='{}' WHERE attempt=?").run(id),
			).toThrow("Immutable");
			db.exec("DROP TRIGGER i04_artifact_immutable");
			db.prepare("UPDATE i04_artifact SET body='{}' WHERE attempt=?").run(id);
		}
		if (condition === "expired") clock += 7 * 86400000;
		expect(() => store.read(id)).toThrow();
		expect(() =>
			store.review(
				id,
				2,
				"/missing",
				0,
				"confirm",
				actor,
				"fixture-expectation-checked",
			),
		).toThrow();
	},
);
test("secret canaries never enter the stored JSON, manifests or projections", () => {
	using db = memory();
	const store = evidenceStore(db, owner);
	const id = randomUUID();
	store.begin(id);
	const canary = "SYNTHETIC-CANARY-9472";
	const unsafe = {
		...capture,
		url: `https://fixture.invalid/?secret=${canary}`,
		console: canary,
		trace: canary,
		screenshot: canary,
		headers: { authorization: canary },
		hiddenMetadata: canary,
		email: `${canary}@fixture.invalid`,
	};
	store.finish(id, id, "verified", unsafe, canary);
	expect(
		JSON.stringify(db.prepare("SELECT * FROM i04_artifact").all()),
	).not.toContain(canary);
	expect(JSON.stringify(store.read(id))).not.toContain(canary);
	const other = randomUUID();
	store.begin(other);
	expect(() =>
		store.finish(other, other, "verified", {
			...capture,
			observation: { ...capture.observation, dom: canary },
		}),
	).toThrow();
	expect(store.read(other).artifacts).toEqual([null]);
});
test("ambiguous, transient, blocked and incomparable attempts cannot be confirmed", () => {
	using db = memory();
	const store = evidenceStore(db, owner);
	const id = initial(store);
	expect(() =>
		store.review(
			id,
			1,
			"/missing",
			0,
			"confirm",
			actor,
			"fixture-expectation-checked",
		),
	).toThrow();
	const changed = structuredClone(capture);
	changed.observation.routes[1] = [200, "/missing", false, false];
	changed.responses["/missing"] = 200;
	reproduce(store, id, changed);
	expect(store.read(id).findings[0]?.state).toBe("intermittent");
	expect(() =>
		store.review(
			id,
			2,
			"/missing",
			0,
			"confirm",
			actor,
			"fixture-expectation-checked",
		),
	).toThrow();
	const different = initial(store);
	reproduce(store, different, { ...capture, fixture: "d".repeat(64) });
	expect(store.read(different).findings[0]?.state).toBe("inconclusive");
	const blocked = initial(store);
	const attempt = randomUUID();
	store.begin(attempt, blocked);
	expect(() => store.begin(randomUUID(), blocked)).toThrow();
	store.finish(blocked, attempt, "denied");
	expect(store.read(blocked).findings[0]?.state).toBe("blocked");
	expect(() => store.finish(blocked, attempt, "verified", capture)).toThrow();
});
test("healthy checks pass without a follow-up or findings", () => {
	using db = memory();
	const store = evidenceStore(db, owner);
	const id = randomUUID();
	const healthy = structuredClone(capture);
	healthy.observation.routes[1] = [200, "/missing", false, false];
	healthy.responses["/missing"] = 200;
	healthy.responses["/missing-image"] = 200;
	healthy.observation.images[1] = "loaded";
	healthy.observation.layout[0][1] = "clear";
	healthy.observation.layout[1][1] = "clear";
	store.begin(id);
	store.finish(id, id, "verified", healthy);
	expect(store.read(id).findings.map((item) => item.state)).toEqual([
		"pass",
		"pass",
		"pass",
	]);
	expect(() => store.begin(randomUUID(), id)).toThrow();
	expect(() =>
		store.review(id, 1, "/missing", 0, "dismiss", actor, "expected-behavior"),
	).toThrow();
});

test("revocation survives expiry and missing evidence", () => {
	using db = memory();
	let now = Date.now();
	const store = evidenceStore(db, owner, () => now);
	const id = initial(store);
	reproduce(store, id);
	store.review(
		id,
		2,
		"/missing",
		0,
		"confirm",
		actor,
		"fixture-expectation-checked",
	);
	db.prepare("DELETE FROM i04_artifact WHERE attempt=?").run(id);
	now += 7 * 86400000;
	expect(() => store.read(id)).toThrow();
	expect(() =>
		evidenceStore(db, { ...owner, tenantId: randomUUID() }).revoke(
			id,
			2,
			"/missing",
			1,
			actor,
			"evidence-corrected",
		),
	).toThrow();
	expect(
		store.revoke(id, 2, "/missing", 1, actor, "evidence-corrected"),
	).toMatchObject({ state: "superseded", sequence: 2 });
	expect(() =>
		store.revoke(id, 2, "/missing", 1, actor, "evidence-corrected"),
	).toThrow();
	expect(() => store.read(id)).toThrow();
});
