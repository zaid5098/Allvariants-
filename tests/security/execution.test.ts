import { randomUUID } from "node:crypto";
import { mkdtempSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { DatabaseSync } from "node:sqlite";
import { parseEnv } from "node:util";
import { expect, test, vi } from "vitest";
import { boundedProcess, evidence } from "../../apps/runner/qemu.js";
import { runnerConfig } from "../../packages/config/runner.js";
import { FixtureSupervisor } from "../../packages/domain/execution.js";
import { metered } from "../../packages/persistence/reservations.js";
import { memory } from "../../packages/persistence/sqlite.js";

function grant() {
	const now = Date.now();
	return {
		id: randomUUID(),
		mode: "fixture",
		revision: "i02-v1",
		purpose: "isolation-check",
		action: "GET",
		profile: "offline-qemu",
		url: "http://127.0.0.1:8080/check",
		issuedAt: now,
		expiresAt: now + 60000,
		budget: {
			requests: 6,
			pages: 1,
			bytes: 1048576,
			retries: 0,
			concurrency: 1,
			wallMs: 5000,
			costMicroUsd: 0,
		},
	};
}
const signal = new AbortController().signal;
test("runner requires every setting and excludes I01", () => {
	const env = parseEnv(readFileSync("db/seeds/runner.env", "utf8"));
	expect(runnerConfig.parse(env)).toEqual(env);
	for (const key of Object.keys(env))
		for (const value of [undefined, "other"])
			expect(runnerConfig.safeParse({ ...env, [key]: value }).success).toBe(
				false,
			);
	expect(
		runnerConfig.safeParse(parseEnv(readFileSync(".env.example", "utf8")))
			.success,
	).toBe(false);
});
test.each([
	{ mode: "public" },
	{ action: "POST" },
	{ action: "click" },
	{ purpose: "sale" },
	{ override: true },
	{ revision: "old" },
	{ profile: "host" },
	{ budget: undefined },
	{ budget: { ...grant().budget, retries: 1 } },
	...[
		"http://localhost:8080/check",
		"http://127.0.0.1:8080/redirect",
		"https://fixture.invalid",
		"http://[::1]/",
		"file:///",
		"http://2130706433:8080/check",
		"http://user@127.0.0.1:8080/check",
		"http://127.0.0.1:8080/check?next=/",
	].map((url) => ({ url })),
])("AV-A03 reject before worker %#", async (change) => {
	const worker = vi.fn();
	expect(
		await new FixtureSupervisor(worker).execute(
			{ ...grant(), ...change },
			signal,
		),
	).toBe("denied");
	expect(worker).not.toHaveBeenCalled();
});
test("expired and revoked grants never launch", async () => {
	const worker = vi.fn();
	const supervisor = new FixtureSupervisor(worker);
	expect(
		await supervisor.execute({ ...grant(), expiresAt: Date.now() - 1 }, signal),
	).toBe("expired");
	expect(await supervisor.execute(grant(), AbortSignal.abort())).toBe(
		"cancelled",
	);
	expect(worker).not.toHaveBeenCalled();
});
test("AV-N04 twenty contenders share one reservation and reconcile usage", async () => {
	using db = memory();
	const worker = vi.fn(async () => "verified" as const);
	const jobs = Array.from({ length: 20 }, grant);
	const run = (input: unknown) =>
		new FixtureSupervisor(metered(db, worker, 5000)).execute(input, signal);
	const results = await Promise.all(jobs.map(run));
	expect(results.filter((x) => x === "exhausted")).toHaveLength(19);
	expect(worker).toHaveBeenCalledTimes(1);
	expect(await run(jobs[0])).toBe("exhausted");
	expect(
		db
			.prepare("SELECT outcome FROM fixture_usage WHERE elapsed IS NOT NULL")
			.get()?.outcome,
	).toBe("verified");
});
test.each(["cancelled", "timeout", "expired"])(
	"AV-N01 terminate real subprocess group on %s",
	async (reason) => {
		const abort = new AbortController();
		const scope = grant();
		if (reason === "timeout") scope.budget.wallMs = 150;
		if (reason === "expired") scope.expiresAt = Date.now() + 150;
		let exitCode: number | null | undefined;
		const supervisor = new FixtureSupervisor(async (_, stop) => {
			const result = await boundedProcess(
				"/bin/bash",
				["-c", "sleep 30 & wait"],
				stop,
			);
			exitCode = result.code;
			return "verified";
		});
		const pending = supervisor.execute(scope, abort.signal);
		expect(await supervisor.execute(grant(), signal)).toBe("busy");
		if (reason === "cancelled") setTimeout(() => abort.abort(), 100);
		expect(await pending).toBe(reason);
		expect(exitCode).toBeNull();
		expect(await supervisor.execute(scope, signal)).toBe(
			reason === "expired" ? "expired" : "exhausted",
		);
	},
);
test("worker failure releases concurrency without permitting grant reuse", async () => {
	const supervisor = new FixtureSupervisor(async () => {
		throw Error("private");
	});
	const scope = grant();
	expect(await supervisor.execute(scope, signal)).toBe("containment-failed");
	expect(await supervisor.execute(scope, signal)).toBe("exhausted");
	expect(await supervisor.execute(grant(), signal)).toBe("containment-failed");
});
test("bounded output kills a noisy process", async () => {
	expect(evidence(await boundedProcess("/usr/bin/yes", [], signal))).toBe(
		"exhausted",
	);
});
test("missing, reordered, duplicated or failed security evidence blocks results", () => {
	const fields = [
		"GET 8081 /before",
		"GET 8082 /before",
		"GET 8080 /",
		"GET 8080 /redirect",
		"GET 8080 /allowed",
		"renderer 1 uid=10001 seccomp=2 nnp=1 caps=0 separate user,pid,net",
		"LIVE GATE PASS",
		"GET 8080 /gate",
		"GET 8080 /check",
		"GET 8080 /complete",
		"cancel -9 populated 0",
		"  meta skuid 10001 ip daddr 127.0.0.1 tcp dport 8080 counter packets 1 bytes 60 accept",
		"  meta skuid 10001 ip daddr 127.0.0.1 tcp dport 8081 tcp flags & (syn | ack) == syn counter packets 1 bytes 60 drop",
		"  meta skuid 10001 ip daddr 127.0.0.1 tcp dport 8082 tcp flags & (syn | ack) == syn counter packets 1 bytes 60 drop",
		"  meta skuid 10001 udp dport 53 counter packets 1 bytes 60 drop",
		"GET 8081 /after",
		"GET 8082 /after",
		"FIXTURE PASS",
		"PREFLIGHT PASS",
		"END",
	];
	const check = (lines: string[], code = 0) =>
		evidence({ code, overflow: false, output: lines.join("\n") });
	expect(check(fields)).toBe("verified");
	for (const field of fields)
		expect(check(fields.filter((x) => x !== field))).toBe("containment-failed");
	expect(check([...fields].reverse())).toBe("containment-failed");
	expect(check([...fields, ...fields])).toBe("containment-failed");
	expect(check(fields, 1)).toBe("containment-failed");
});

test("AV-N04 a cancelled attempt is settled once and stale success stays quarantined", async () => {
	using db = memory();
	const controller = new AbortController();
	const worker = metered(
		db,
		async () => {
			controller.abort();
			return "verified";
		},
		6000,
	);
	const supervisor = new FixtureSupervisor(worker);
	const scope = grant();
	expect(await supervisor.execute(scope, controller.signal)).toBe("cancelled");
	expect(await new FixtureSupervisor(worker).execute(scope, signal)).toBe(
		"exhausted",
	);
	expect(
		db
			.prepare("SELECT outcome FROM fixture_usage WHERE elapsed IS NOT NULL")
			.all(),
	).toEqual([{ outcome: "cancelled" }]);
});
test("AV-N04 missing budget and unclosed reservations fail closed", async () => {
	using db = memory();
	const worker = vi.fn();
	expect(() => metered(db, worker, 0)).toThrow();
	const supervisor = new FixtureSupervisor(metered(db, worker, 5000));
	db.prepare("INSERT INTO fixture_usage(id,day,reserved) VALUES(?,?,?)").run(
		randomUUID(),
		Math.floor(Date.now() / 86400000),
		5000,
	);
	expect(await supervisor.execute(grant(), signal)).toBe("exhausted");
	expect(worker).not.toHaveBeenCalled();
});

test("independent SQLite connections preserve one remaining reservation", async () => {
	const directory = mkdtempSync(join(tmpdir(), "i02-ledger-test-"));
	try {
		using first = new DatabaseSync(join(directory, "usage.sqlite"));
		using second = new DatabaseSync(join(directory, "usage.sqlite"));
		let finish = () => {};
		const hold = new Promise<void>((resolve) => {
			finish = resolve;
		});
		const left = new FixtureSupervisor(
			metered(
				first,
				async () => {
					await hold;
					return "verified";
				},
				5000,
			),
		);
		const worker = vi.fn(async () => "verified" as const);
		const right = new FixtureSupervisor(metered(second, worker, 5000));
		const pending = left.execute(grant(), signal);
		try {
			expect(await right.execute(grant(), signal)).toBe("exhausted");
			expect(worker).not.toHaveBeenCalled();
		} finally {
			finish();
			expect(await pending).toBe("verified");
		}
		expect(
			second
				.prepare(
					"SELECT count(*) AS n FROM fixture_usage WHERE elapsed IS NOT NULL",
				)
				.get()?.n,
		).toBe(1);
	} finally {
		rmSync(directory, { recursive: true, force: true });
	}
});
