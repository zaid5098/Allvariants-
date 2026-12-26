import assert from "node:assert/strict";
import { fork } from "node:child_process";
import { once } from "node:events";
import { mkdtempDisposableSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { DatabaseSync } from "node:sqlite";
import { monitor, probe } from "../dist/apps/operator/monitor.js";
import { fixtureOwner } from "../dist/apps/runner/state.js";

const starts = Date.parse("2028-01-01");
const plan = {
	owner: fixtureOwner(),
	revision: "a4076a1b-5841-409d-9a3f-07e5e28da08c",
	recipe: "NAV-02/v1:/missing:800x600",
	zone: "UTC",
	minute: 0,
	first: "2028-01-01",
	days: 1,
	starts,
	ends: starts + 86400000,
	attempts: 2,
};
if (process.send) {
	process.once("message", (file) => {
		const db = new DatabaseSync(file);
		const service = monitor(
			db,
			plan,
			() => true,
			() => starts,
		);
		service.tick();
		const ticket = service.claim();
		process.send(ticket ?? null, () => process.exit(ticket ? 77 : 0));
	});
	process.send("ready");
} else {
	using dir = mkdtempDisposableSync(join(tmpdir(), "monitor-"));
	const file = join(dir.path, "race.sqlite");
	const children = Array.from({ length: 4 }, () =>
		fork(new URL(import.meta.url)),
	);
	await Promise.all(children.map((c) => once(c, "message")));
	const results = await Promise.all(
		children.map(async (c) => {
			const result = Promise.all([once(c, "message"), once(c, "exit")]);
			c.send(file);
			const [[ticket], [code]] = await result;
			assert.equal(code, ticket ? 77 : 0);
			return ticket;
		}),
	);
	const winners = results.filter(Boolean);
	assert.equal(winners.length, 1);
	using db = new DatabaseSync(file);
	using watcher = new DatabaseSync(file, { readOnly: true });
	assert.equal(probe(watcher, starts).ready, true);
	assert.equal(probe(watcher, starts + 10000).ready, false);
	let now = starts + 10000;
	const service = monitor(
		db,
		plan,
		() => true,
		() => now,
	);
	service.tick();
	now += 2000;
	const retry = service.claim();
	assert.equal(retry?.fence, 2);
	assert.equal(service.complete(winners[0], "infra"), false);
	assert.equal(service.complete(retry, "infra"), true);
	assert.equal(service.status().expected, 1);
	assert.equal(service.status().completed.n, 0);
	assert.equal(service.status().circuit, "open");
	service.pause();
	assert.equal(service.claim(), undefined);
	console.log(
		"Four processes, one lease, worker exit, fenced retry and rollback pause passed",
	);
}
