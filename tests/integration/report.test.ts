import { createHash, randomUUID } from "node:crypto";
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { DatabaseSync } from "node:sqlite";
import { expect, test } from "vitest";
import { evidenceStore } from "../../packages/persistence/evidence.js";
import { reports } from "../../packages/persistence/report.js";
import { memory } from "../../packages/persistence/sqlite.js";
import { renderReport } from "../../packages/reports/render.js";
import { capture } from "../fixtures/evidence.js";

const owner = {
	tenantId: randomUUID(),
	projectId: randomUUID(),
	propertyId: randomUUID(),
};
const actor = "local-operator-1000";

function audit(
	db: DatabaseSync,
	clock = Date.now,
	confirmed = false,
	body: unknown = capture,
) {
	const store = evidenceStore(db, owner, clock);
	const id = randomUUID();
	store.begin(id);
	store.finish(id, id, "verified", body);
	if (confirmed) {
		const run = randomUUID();
		store.begin(run, id);
		store.finish(id, run, "verified", body);
		store.review(
			id,
			2,
			"/missing",
			0,
			"confirm",
			actor,
			"fixture-expectation-checked",
		);
	}
	return id;
}
function approved(
	store: ReturnType<typeof reports>,
	id: string,
	exportsAllowed = true,
) {
	const { draft, digest } = store.draft(id, exportsAllowed);
	return store.approve(
		randomUUID(),
		id,
		draft.revision,
		digest,
		exportsAllowed,
		actor,
	);
}

test("durable offline snapshot drives equivalent HTML, Markdown and JSON", () => {
	const dir = mkdtempSync(join(tmpdir(), "i05-report-"));
	try {
		const path = join(dir, "test.sqlite");
		let reportId: string;
		{
			using db = new DatabaseSync(path);
			const store = reports(db, owner);
			const id = audit(db, Date.now, true, {
				...capture,
				caption: "<script>CANARY</script>",
				url: "https://outside.invalid/?token=CANARY",
				screenshot: "CANARY",
			});
			reportId = approved(store, id).id;
		}
		using db = new DatabaseSync(path);
		const store = reports(db, owner);
		const snapshot = store.read(reportId, true);
		const md = renderReport(snapshot, "markdown");
		const json = renderReport(snapshot, "json");
		const html = renderReport(snapshot, "html");
		expect(renderReport(store.read(reportId, false), "html")).toBe(html);
		expect(JSON.parse(json).content.issues).toHaveLength(1);
		for (const output of [md, json, html]) {
			expect(output).toContain(snapshot.contentDigest);
			expect(output).toContain(snapshot.content.issues[0]?.evidence[0]);
			expect(output).toContain(
				"Approved details route returned HTTP 404 in both attempts",
			);
			expect(output).not.toMatch(
				/CANARY|outside\.invalid|missing-image|local-operator|<script|<img|<iframe/,
			);
		}
		expect(snapshot.content.coverage).toMatchObject({
			blocked: 1,
			inconclusive: 1,
			observations: 1,
			unconfirmed: 1,
		});
		expect(html).toContain("default-src 'none'");
		expect(html).toContain("<main><h1>");
		expect(() => db.exec("UPDATE i05_report SET body='{}'")).toThrow(
			"Immutable report",
		);
	} finally {
		rmSync(dir, { recursive: true, force: true });
	}
});

test("healthy and blocked audits show honest zero-issue coverage", () => {
	using db = memory();
	const healthy = structuredClone(capture);
	healthy.observation.routes[1] = [200, "/missing", false, false];
	healthy.responses["/missing"] = 200;
	healthy.observation.images[1] = "loaded";
	healthy.responses["/missing-image"] = 200;
	healthy.observation.layout[0][1] = "clear";
	healthy.observation.layout[1][1] = "clear";
	const store = reports(db, owner);
	const clean = approved(store, audit(db, Date.now, false, healthy));
	expect(clean.content.issues).toHaveLength(0);
	expect(clean.content.coverage.unconfirmed).toBe(0);
	const id = randomUUID();
	const evidence = evidenceStore(db, owner);
	evidence.begin(id);
	evidence.finish(id, id, "denied");
	const blocked = approved(store, id);
	expect(blocked.content.issues).toEqual([]);
	expect(blocked.content.coverage.blocked).toBe(1);
	expect(renderReport(blocked, "html")).toContain(
		"No confirmed issues in the sampled coverage.",
	);
});

test("approval binds exact revision, rendered content and export permission", () => {
	using db = memory();
	const store = reports(db, owner);
	const id = audit(db);
	const { digest } = store.draft(id, false);
	expect(() => store.read(id, false)).toThrow();
	expect(() =>
		store.approve(randomUUID(), id, 1, digest, true, actor),
	).toThrow();
	expect(() =>
		store.approve(randomUUID(), id, 2, digest, false, actor),
	).toThrow();
	expect(() =>
		store.approve(randomUUID(), id, 1, digest, false, "visitor"),
	).toThrow();
	const report = store.approve(randomUUID(), id, 1, digest, false, actor);
	expect(store.read(report.id, false).content.issues).toHaveLength(0);
	expect(() => store.read(report.id, true)).toThrow();
	for (const format of ["markdown", "json"] as const)
		expect(() => renderReport(store.read(report.id, false), format)).toThrow(
			"Export unavailable",
		);
	const next = randomUUID();
	evidenceStore(db, owner).begin(next, id);
	expect(() => store.read(report.id, false)).toThrow();
});

test.each([
	"expiry",
	"revocation",
	"evidence-revocation",
	"missing",
	"corrupt",
])("deny render and export after %s", (condition) => {
	using db = memory();
	let now = Date.now();
	const clock = () => now;
	const store = reports(db, owner, clock);
	const id = audit(db, clock, true);
	const report = approved(store, id);
	if (condition === "expiry") now += 7 * 86400000;
	if (condition === "revocation") store.revoke(report.id, actor);
	if (condition === "evidence-revocation")
		evidenceStore(db, owner, clock).revoke(
			id,
			2,
			"/missing",
			1,
			actor,
			"evidence-corrected",
		);
	if (condition === "missing")
		db.prepare("DELETE FROM i04_artifact WHERE attempt=?").run(id);
	if (condition === "corrupt") {
		db.exec("DROP TRIGGER i05_report_immutable");
		db.prepare("UPDATE i05_report SET body=? WHERE id=?").run("{}", report.id);
	}
	expect(() => store.read(report.id, false)).toThrow();
	expect(() => store.read(report.id, true)).toThrow();
});

test("cross-scope reads and revokes fail closed and rehashed injected content is denied", () => {
	using db = memory();
	const store = reports(db, owner);
	const report = approved(store, audit(db, Date.now, true));
	for (const key of Object.keys(owner)) {
		const other = reports(db, { ...owner, [key]: randomUUID() });
		expect(() => other.read(report.id, true)).toThrow();
		other.revoke(report.id, actor);
		expect(store.read(report.id, true)).toEqual(report);
	}
	const tampered = structuredClone(report);
	tampered.content.scope = "Unsupported commercial claim";
	const hash = (s: string) => createHash("sha256").update(s).digest("hex");
	tampered.contentDigest = hash(JSON.stringify(tampered.content));
	const body = JSON.stringify(tampered);
	db.exec("DROP TRIGGER i05_report_immutable");
	db.prepare("UPDATE i05_report SET body=?,digest=? WHERE id=?").run(
		body,
		hash(body),
		report.id,
	);
	expect(() => store.read(report.id, true)).toThrow();
	expect(() =>
		renderReport(
			{
				...report,
				content: { ...report.content, scope: '<img src="javascript:bad">' },
			},
			"html",
		),
	).toThrow();
});

test("a later review invalidates the old snapshot even when the issue list returns to empty", () => {
	using db = memory();
	const evidence = evidenceStore(db, owner);
	const store = reports(db, owner);
	const id = audit(db);
	const second = randomUUID();
	evidence.begin(second, id);
	evidence.finish(id, second, "verified", capture);
	const earlier = approved(store, id);
	expect(earlier.content.issues).toHaveLength(0);
	evidence.review(
		id,
		2,
		"/missing",
		0,
		"confirm",
		actor,
		"fixture-expectation-checked",
	);
	expect(() => store.read(earlier.id, true)).toThrow();
	evidence.revoke(id, 2, "/missing", 1, actor, "evidence-corrected");
	expect(store.draft(id, true).draft.issues).toHaveLength(0);
	expect(() => store.read(earlier.id, true)).toThrow();
});
