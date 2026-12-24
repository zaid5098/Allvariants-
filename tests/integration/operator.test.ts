import { randomUUID } from "node:crypto";
import { once } from "node:events";
import { readFileSync } from "node:fs";
import { get as httpGet, request as httpRequest } from "node:http";
import type { AddressInfo } from "node:net";
import { setTimeout as delay } from "node:timers/promises";
import { expect, test } from "vitest";
import { operatorServer } from "../../apps/operator/http.js";
import { workspace } from "../../apps/operator/workspace.js";
import type { runFixture } from "../../apps/runner/run.js";
import { fixtureOwner } from "../../apps/runner/state.js";
import { evidenceStore } from "../../packages/persistence/evidence.js";
import { fixtureUsage } from "../../packages/persistence/reservations.js";
import { memory } from "../../packages/persistence/sqlite.js";
import { capture } from "../fixtures/evidence.js";

const actor = "local-operator-1000";
const owner = fixtureOwner();
const env = Object.fromEntries(
	readFileSync("db/seeds/runner.env", "utf8")
		.trim()
		.split("\n")
		.map((line) => line.split("=")),
);
const rows = JSON.parse(readFileSync("db/seeds/prospects.json", "utf8"));

test("local HTTP requires exact host, session, same-origin mutations and strict scope", async () => {
	using operator = memory();
	using evidence = memory();
	using usage = memory();
	const app = workspace({ operator, evidence, usage }, owner, {}, actor);
	const { server, key } = operatorServer(app);
	server.listen(0, "127.0.0.1");
	await once(server, "listening");
	const home = `http://127.0.0.1:${(server.address() as AddressInfo).port}`;
	try {
		const anonymous = await fetch(`${home}/api/workspace`);
		expect(anonymous.status).toBe(401);
		const wrongHost = await new Promise<number | undefined>(
			(resolve, reject) => {
				httpGet(
					`${home}/`,
					{ headers: { host: "another.invalid" } },
					(response) => {
						response.resume();
						resolve(response.statusCode);
					},
				).on("error", reject);
			},
		);
		expect(wrongHost).toBe(403);
		const login = async (token: string, origin = home) =>
			fetch(`${home}/api/login`, {
				method: "POST",
				headers: { origin, "content-type": "application/json" },
				body: JSON.stringify({ token }),
			});
		expect((await login(key, "http://another.invalid")).status).toBe(403);
		expect((await login("f".repeat(64))).status).toBe(401);
		const signed = await login(key);
		expect(signed.status).toBe(200);
		const stamp = signed.headers.get("set-cookie") ?? "";
		expect(stamp).toMatch(/HttpOnly; SameSite=Strict/);
		const cookie = stamp.split(";")[0] ?? "";
		const get = (path: string) => fetch(home + path, { headers: { cookie } });
		const post = (body: unknown, origin = home) =>
			fetch(`${home}/api/action`, {
				method: "POST",
				headers: { origin, cookie, "content-type": "application/json" },
				body: JSON.stringify(body),
			});
		const empty = await get("/api/workspace");
		expect(empty.headers.get("cache-control")).toBe("no-store");
		expect(empty.headers.get("content-security-policy")).toContain(
			"frame-ancestors 'none'",
		);
		expect(await empty.json()).toMatchObject({
			jobs: [],
			blocked: expect.stringContaining("disabled"),
		});
		expect(
			(await post({ action: "run", key: randomUUID(), repeat: null })).status,
		).toBe(409);
		expect(
			(
				await post({
					action: "run",
					key: randomUUID(),
					repeat: null,
					tenant: owner.tenantId,
				})
			).status,
		).toBe(400);
		expect(
			(
				await post({
					action: "run",
					key: randomUUID(),
					repeat: null,
					url: "https://outside.invalid/",
				})
			).status,
		).toBe(400);
		expect(
			(await post({ action: "import", rows }, "http://another.invalid")).status,
		).toBe(403);
		expect((await post({ action: "import", rows })).status).toBe(200);
		expect((await post({ action: "import", rows })).status).toBe(200);
		expect((await get(`/report/${randomUUID()}/html`)).status).toBe(404);
		const mutation = JSON.stringify({
			action: "withdraw",
			source: "manual-one",
		});
		const inFlight = httpRequest(`${home}/api/action`, {
			method: "POST",
			headers: {
				origin: home,
				cookie,
				expect: "100-continue",
				"content-type": "application/json",
				"content-length": Buffer.byteLength(mutation),
			},
		});
		const completed = once(inFlight, "response");
		inFlight.flushHeaders();
		await once(inFlight, "continue");
		const logout = await fetch(`${home}/api/logout`, {
			method: "POST",
			headers: { origin: home, cookie },
		});
		expect(logout.status).toBe(200);
		expect((await get("/api/workspace")).status).toBe(401);
		inFlight.end(mutation);
		const [afterLogout] = await completed;
		afterLogout.resume();
		expect(afterLogout.statusCode).toBe(401);
		expect(app.summary().prospects.withdrawn).toEqual([]);
	} finally {
		server.close();
		await once(server, "close");
		await app.stop();
	}
});

test("persistent catalog preserves canonical grouping and withdrawal across service restart", () => {
	using operator = memory();
	using evidence = memory();
	using usage = memory();
	const db = { operator, evidence, usage };
	const one = workspace(db, owner, {}, actor);
	one.action({ action: "import", rows });
	one.action({ action: "withdraw", source: "manual-one" });
	const two = workspace(db, owner, {}, actor);
	two.action({ action: "import", rows });
	const current = two.summary().prospects;
	expect(current).toMatchObject({
		withdrawn: ["manual-one"],
		prospects: [
			{
				property: "https://fixture.invalid/",
				permission: "unapproved",
				observations: [{ source: { id: "manual-two" } }],
			},
		],
	});
	expect(current.sources).toHaveLength(2);
	expect(() =>
		two.action({
			action: "import",
			rows: [{ ...rows[0], company: "Conflict" }],
		}),
	).toThrow();
	expect(() =>
		two.action({
			action: "import",
			rows: [{ ...rows[0], url: "https://external.invalid/" }],
		}),
	).toThrow();
	const other = workspace(db, { ...owner, tenantId: randomUUID() }, {}, actor);
	expect(other.summary().prospects.prospects).toEqual([]);
});

test("one logical job, durable cancellation, full budget interlock and no dispatch on replay", async () => {
	using operator = memory();
	using evidence = memory();
	using usage = memory();
	const db = { operator, evidence, usage };
	let dispatched = 0;
	const work: typeof runFixture = async (_config, { id }, signal) => {
		dispatched++;
		if (!signal.aborted) await once(signal, "abort");
		return {
			result: "cancelled",
			audit: id,
			attempt: id,
			elapsedMs: 0,
			diagnostic: undefined,
			pendingEvidence: undefined,
		};
	};
	const first = workspace(db, owner, env, actor, work);
	const second = workspace(db, owner, env, actor, work);
	const key = randomUUID();
	const action = { action: "run", key, repeat: null };
	try {
		expect(first.action(action)).toMatchObject({ id: key, outcome: null });
		expect(second.action(action)).toMatchObject({ id: key });
		expect(() => second.action({ ...action, repeat: randomUUID() })).toThrow();
		expect(() => second.action({ ...action, key: randomUUID() })).toThrow();
		await delay(10);
		expect(dispatched).toBe(1);
		expect(second.action({ action: "cancel", job: key })).toMatchObject({
			outcome: null,
			cancelled: expect.any(Number),
		});
		await expect
			.poll(() => first.summary().jobs[0]?.outcome, { timeout: 1500 })
			.toBe("cancelled");
		expect(first.action(action)).toMatchObject({
			id: key,
			outcome: "cancelled",
		});
		expect(dispatched).toBe(1);
		fixtureUsage(usage, Date.now(), 3600000);
		usage
			.prepare("INSERT INTO fixture_usage(id,day,reserved) VALUES(?,?,?)")
			.run(randomUUID(), Math.floor(Date.now() / 86400000), 3500000);
		expect(first.summary().blocked).toMatch(/budget/);
		expect(() => first.action({ ...action, key: randomUUID() })).toThrow();
	} finally {
		await first.stop();
		await second.stop();
	}
});

test("fixture review and export require independent capture, exact approval and current evidence", async () => {
	using operator = memory();
	using evidence = memory();
	using usage = memory();
	const db = { operator, evidence, usage };
	const store = evidenceStore(evidence, owner);
	const worker: typeof runFixture = async (
		_config,
		{ id = randomUUID(), repeat },
	) => {
		const audit = store.begin(id, repeat);
		store.finish(audit, id, "verified", capture);
		return {
			result: "verified",
			audit,
			attempt: id,
			elapsedMs: 0,
			diagnostic: undefined,
			pendingEvidence: undefined,
		};
	};
	const app = workspace(db, owner, env, actor, worker);
	async function run(repeat: string | null) {
		const key = randomUUID();
		app.action({ action: "run", key, repeat });
		await expect
			.poll(() => app.summary().jobs.find((item) => item.id === key)?.outcome)
			.toBe("verified");
		return key;
	}
	try {
		const audit = await run(null);
		const review = {
			action: "review",
			audit,
			revision: 1,
			sequence: 0,
			target: "/missing",
			decision: "confirm",
			reason: "fixture-expectation-checked",
		};
		expect(() => app.action(review)).toThrow();
		const candidate = app.action({ action: "draft", audit, exports: true }) as {
			digest: string;
			draft: { issues: unknown[] };
		};
		expect(candidate.draft.issues).toEqual([]);
		await run(audit);
		const revision = { ...review, revision: 2 };
		app.action(revision);
		expect(() => app.action(revision)).toThrow();
		const { digest } = app.action({
			action: "draft",
			audit,
			exports: true,
		}) as { digest: string };
		const approval = {
			action: "approve",
			audit,
			revision: 2,
			digest,
			exports: true,
		};
		expect(() => app.action({ ...approval, exports: false })).toThrow();
		expect(() =>
			app.action({ ...approval, digest: candidate.digest }),
		).toThrow();
		const approved = app.action(approval) as { id: string };
		expect(app.action(approval)).toEqual(approved);
		expect(
			JSON.parse(app.report(approved.id, "json")).content.issues,
		).toHaveLength(1);
		expect(app.report(approved.id, "markdown")).toContain(digest);
		expect(app.report(approved.id, "html")).toContain(digest);
		expect(
			operator
				.prepare("SELECT format,report FROM i06_export ORDER BY rowid")
				.all(),
		).toEqual([
			{ format: "json", report: approved.id },
			{ format: "markdown", report: approved.id },
		]);
		const outside = workspace(
			db,
			{ ...owner, projectId: randomUUID() },
			env,
			actor,
		);
		expect(() => outside.audit(audit)).toThrow();
		expect(() => outside.report(approved.id, "html")).toThrow();
		expect(() =>
			outside.action({ action: "revoke", report: approved.id }),
		).toThrow();
		app.action({
			...revision,
			sequence: 1,
			decision: "revoke",
			reason: "evidence-corrected",
		});
		expect(() => app.report(approved.id, "html")).toThrow();
		expect(() => app.report(approved.id, "json")).toThrow();
		expect(() => app.action(approval)).toThrow();
	} finally {
		await app.stop();
	}
});
