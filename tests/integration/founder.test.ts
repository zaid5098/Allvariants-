import { randomUUID } from "node:crypto";
import { once } from "node:events";
import { mkdtempSync, rmSync } from "node:fs";
import type { AddressInfo } from "node:net";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { DatabaseSync } from "node:sqlite";
import { expect, test, vi } from "vitest";
import { founderReadModel } from "../../apps/operator/founder/data.js";
import { founderHost, operatorServer } from "../../apps/operator/http.js";
import { operatorState } from "../../apps/operator/state.js";
import { fixtureOwner } from "../../apps/runner/state.js";
import { fixtureUsage } from "../../packages/persistence/reservations.js";
import { memory } from "../../packages/persistence/sqlite.js";

test("founder routes require their own live session and expose only scoped read metadata", async () => {
	const tmp = mkdtempSync(join(tmpdir(), "p33-test-"));
	using journal = memory();
	const owner = fixtureOwner();
	const other = { ...owner, tenantId: randomUUID() };
	const id = randomUUID();
	const otherId = randomUUID();
	const file = join(tmp, "fixture-operator.sqlite");
	{
		using db = new DatabaseSync(file);
		const state = operatorState(db, owner);
		state.import([
			{
				company: "PRIVATE-FIXTURE-CANARY",
				url: "https://fixture.invalid/",
				cohort: "synthetic",
				source: { id: "source-canary", kind: "manual-fixture" },
				factors: [null, null, null, null, null, null],
			},
		]);
		state.start(id, null, () => {});
		state.finish(id, undefined, "containment-failed", "RAW-DIAGNOSTIC-CANARY");
		const outsider = operatorState(db, other);
		outsider.start(otherId, null, () => {});
		outsider.finish(otherId, undefined, "verified");
	}
	const model = founderReadModel(
		journal,
		owner,
		"local-founder-1000",
		(name) => new DatabaseSync(join(tmp, `${name}.sqlite`), { readOnly: true }),
	);
	const { server, key } = operatorServer(model);
	server.listen(0, founderHost);
	await once(server, "listening");
	const host = `http://${founderHost}:${(server.address() as AddressInfo).port}`;
	function request(path: string, cookie = "", body?: unknown, origin = host) {
		return fetch(host + path, {
			headers: {
				cookie,
				...(body !== undefined
					? { origin, "content-type": "application/json" }
					: {}),
			},
			...(body !== undefined
				? { method: "POST", body: JSON.stringify(body) }
				: {}),
		});
	}
	try {
		expect((await request("/founder/overview")).status).toBe(401);
		expect(
			(await request("/founder/jobs", "av_fixture_session=operator")).status,
		).toBe(401);
		expect(
			(
				await request("/founder/login", "", {
					token: randomUUID().replaceAll("-", "").repeat(2),
				})
			).status,
		).toBe(401);
		expect(
			(
				await request(
					"/founder/login",
					"",
					{ token: key },
					"https://fixture.invalid",
				)
			).status,
		).toBe(403);
		const login = await request("/founder/login", "", { token: key });
		expect(login.status).toBe(200);
		const header = login.headers.get("set-cookie") ?? "";
		expect(header).not.toMatch(/Domain=/i);
		expect(header).toMatch(
			/av_founder_session=.*Path=\/founder; HttpOnly; SameSite=Strict/,
		);
		const cookie = header.split(";")[0];
		const jobs = await request("/founder/jobs?filter=all", cookie);
		expect(jobs.status).toBe(200);
		expect(jobs.headers.get("cache-control")).toBe("no-store");
		const html = await jobs.text();
		expect(html).toContain(id);
		expect(html).toContain('aria-current="page"');
		expect(html).not.toContain(otherId);
		expect(html).not.toContain("RAW-DIAGNOSTIC-CANARY");
		const overview = await (await request("/founder/overview", cookie)).text();
		expect(overview).toContain("Prospect groups");
		expect(overview).not.toContain("PRIVATE-FIXTURE-CANARY");
		expect(overview).not.toContain("source-canary");
		const usage = await (await request("/founder/usage", cookie)).text();
		expect(usage).toContain("Source ledger unavailable");
		{
			using meter = new DatabaseSync(join(tmp, "fixture-usage.sqlite"));
			const now = Date.now();
			const day = Math.floor(now / 86400000);
			fixtureUsage(meter, now, 3600000);
			const insert = meter.prepare(
				"INSERT INTO fixture_usage(id,day,reserved,elapsed) VALUES(?,?,?,?)",
			);
			insert.run(randomUUID(), day, 10000, 5000);
			insert.run(randomUUID(), day, 20000, null);
			insert.run(randomUUID(), day - 1, 70000, 60000);
			const view = model.usage();
			expect(view).toMatchObject({
				settledMs: 5000,
				reservedMs: 20000,
				remainingMs: 3575000,
			});
			expect(
				meter.prepare("SELECT count(*) AS count FROM fixture_usage").get(),
			).toEqual({ count: 3 });
		}

		expect((await request("/founder/jobs?scope=other", cookie)).status).toBe(
			400,
		);
		expect(
			(await request("/api/action", cookie, { action: "run" })).status,
		).toBe(405);
		expect((await request("/api/workspace", cookie)).status).toBe(404);
		expect((await request(`/report/${id}/json`, cookie)).status).toBe(404);
		const now = Date.now();
		const clock = vi.spyOn(Date, "now").mockReturnValue(now + 86400000);
		try {
			expect((await request("/founder/jobs", cookie)).status).toBe(401);
		} finally {
			clock.mockRestore();
		}

		expect((await request("/founder/logout", cookie, {})).status).toBe(200);
		expect((await request("/founder/jobs", cookie)).status).toBe(401);
		expect(
			journal.prepare("SELECT outcome FROM p33_access ORDER BY rowid").all(),
		).toEqual([
			{ outcome: "denied" },
			{ outcome: "denied" },
			{ outcome: "denied" },
			{ outcome: "signed-in" },
			{ outcome: "granted" },
			{ outcome: "granted" },
			{ outcome: "granted" },
			{ outcome: "forbidden" },
			{ outcome: "denied" },
			{ outcome: "signed-out" },
			{ outcome: "denied" },
		]);
	} finally {
		server.close();
		await once(server, "close");
		rmSync(tmp, { recursive: true, force: true });
	}
});
