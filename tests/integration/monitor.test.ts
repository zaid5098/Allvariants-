import { maintenance, recoveryDrill } from "../../apps/operator/maintenance.js";
import { operatorState } from "../../apps/operator/state.js";
import { fixturePilots } from "../../apps/operator/pilot.js";
import { fixtureUsage } from "../../packages/persistence/reservations.js";
import { evidenceStore } from "../../packages/persistence/evidence.js";
import { randomUUID } from "node:crypto";
import { expect, test } from "vitest";
import { fixtureOwner } from "../../apps/runner/state.js";
import { memory } from "../../packages/persistence/sqlite.js";
import { monitor, probe } from "../../apps/operator/monitor.js";
import { slots, type Plan, day } from "../../apps/operator/schedule.js";
import { capture } from "../fixtures/evidence.js";

const start = Date.parse("2028-02-28");
const plan: Plan = {
	owner: fixtureOwner(),
	revision: randomUUID(),
	recipe: "NAV-02/v1:/missing:800x600",
	zone: "UTC",
	minute: 0,
	first: "2028-02-28",
	days: 10,
	starts: start,
	ends: start + 10 * day,
	attempts: 12,
};
const actor = "local-operator-1000";
const fixed = structuredClone(capture);
fixed.observation.routes[1] = [200, "/missing", false, false];
fixed.responses["/missing"] = 200;
function setup(db: ReturnType<typeof memory>, p = plan) {
	const env = { now: p.starts, active: true, recipient: true };
	const open = () =>
		monitor(
			db,
			p,
			(_p, _n, a) => env.active && (a !== "recipient" || env.recipient),
			() => env.now,
		);
	const m = open();
	function run(data: unknown) {
		const t = m.claim();
		if (!t) throw Error("Expected lease");
		expect(m.complete(t, data)).toBe(true);
		expect(m.complete(t, data)).toBe(false);
		return t.slot;
	}
	return { env, m, open, run };
}
test("local gap, fold, leap month, fractional offset and outage", () => {
	const zone = "America/New_York";
	function dst(first: string, minute: number) {
		const starts = Date.parse(first);
		return {
			...plan,
			first,
			zone,
			minute,
			days: 1,
			starts,
			ends: starts + day,
		};
	}
	const spring = dst("2028-03-12", 150);
	expect(slots(spring)).toEqual([
		{
			slot: "2028-03-12T02:30",
			gap: true,
			due: Date.parse("2028-03-12T07:00Z"),
		},
	]);
	expect(slots(dst("2028-11-05", 90))[0]?.due).toBe(
		Date.parse("2028-11-05T05:30Z"),
	);
	expect(slots({ ...plan, zone: "Asia/Kathmandu", minute: 345 })[0]?.due).toBe(
		start,
	);
	expect(slots(plan)[2]?.slot).toBe("2028-03-01T00:00");
	using db = memory();
	const { m, env } = setup(db, spring);
	env.now += 8 * 3600000;
	m.tick();
	m.tick();
	expect(m.status().coverage).toEqual([{ state: "dst-skipped", n: 1 }]);
	using db2 = memory();
	const second = setup(db2);
	second.env.now += 3 * day;
	second.m.tick();
	expect(second.m.status().coverage).toContainEqual({ state: "missed", n: 3 });
	expect(second.m.status().completed?.n).toBe(0);
	second.env.now--;
	expect(second.m.claim).toThrow();
});
test("restart, heartbeat, expiry, stale fence and bounded retry consume one occurrence", () => {
	using db = memory();
	const { m, env, open } = setup(db);
	m.tick();
	m.tick();
	const a = m.claim();
	if (!a) throw Error();
	env.now += 9000;
	expect(m.heartbeat(a)).toBe(true);
	const other = open();
	expect(other.claim()).toBeUndefined();
	env.now += 10000;
	expect(other.complete(a, capture)).toBe(false);
	expect(m.claim()).toBeUndefined();
	env.now += 2000;
	const b = other.claim();
	if (!b) throw Error();
	expect(b.fence).toBe(2);
	expect(other.complete(a, fixed)).toBe(false);
	expect(other.complete(b, "infra")).toBe(true);
	expect(m.status().circuit).toBe("open");
	expect(m.status().attempts).toHaveLength(2);
	env.now = start + day;
	const probe = m.claim();
	if (!probe) throw Error();
	expect(other.status().circuit).toBe("half-open");
	expect(other.claim()).toBeUndefined();
	m.complete(probe, fixed);
	expect(m.status().circuit).toBe("closed");
});
test("queued and running grants, expired term and incompatible ledgers fail closed", () => {
	for (const mode of ["queued", "running", "expired"]) {
		using db = memory();
		const { m, env } = setup(db);
		m.tick();
		const t = mode === "queued" ? undefined : m.claim();
		if (mode === "expired") env.now = plan.ends;
		else env.active = false;
		if (t) expect(m.complete(t, fixed)).toBe(false);
		m.tick();
		env.active = true;
		expect(m.claim()).toBeUndefined();
		expect(m.status().stopped).toBe(1);
		expect(() =>
			monitor(db, { ...plan, revision: randomUUID() }, () => true),
		).toThrow();
		expect(() =>
			monitor(
				db,
				{ ...plan, owner: { ...plan.owner, projectId: randomUUID() } },
				() => true,
			),
		).toThrow();
	}
});
test("attempt cap, no uncertain retry, denied and malformed observations never pass", () => {
	for (const value of [
		"unknown",
		"infra",
		{ diagnostic: "synthetic-sensitive-value" },
		"blocked",
	]) {
		using db = memory();
		const { m, env, run } = setup(db, { ...plan, attempts: 1 });
		run(value);
		env.now += 5000;
		expect(m.claim()).toBeUndefined();
		env.now = start + day;
		expect(m.claim()).toBeUndefined();
		expect(m.status().coverage).toContainEqual({
			state: "budget",
			n: value === "infra" ? 2 : 1,
		});
		expect(m.status().completed?.n).toBe(0);
		expect(JSON.stringify(m.status())).not.toContain("synthetic-sensitive");
	}
});
test("compatible repeat, human verification, independent fix and recurrence", () => {
	using db = memory();
	const { m, env, run } = setup(db);
	const first = run(capture);
	expect(m.review(actor, 1, "verify", first)).toBe(false);
	env.now += day;
	const second = run(capture);
	expect(m.review(actor, 1, "verify", second)).toBe(true);
	expect(m.review(actor, 1, "verify", second)).toBe(false);
	expect(m.deliver()).toBe("delivered");
	expect(m.deliver("transient")).toBe("pending");
	expect(m.deliver()).toBeUndefined();
	env.now += 2000;
	expect(m.deliver()).toBe("delivered");
	expect(m.deliver()).toBeUndefined();
	env.now = start + 2 * day;
	const pass = run(fixed);
	expect(m.status().incidents[0]).toMatchObject({
		state: "verified",
		count: 2,
	});
	expect(m.review(actor, 1, "fixed", pass)).toBe(true);
	env.recipient = false;
	expect(m.deliver()).toBe("revoked");
	env.now += day;
	run(capture);
	expect(m.status().incidents).toHaveLength(2);
	expect(m.deliver("unknown")).toBe("unknown");
	env.now += day;
	expect(m.deliver()).toBeUndefined();
});
test("failed local sink is visible, terminal and independent of observations", () => {
	using db = memory();
	const { m, env, run } = setup(db);
	run(capture);
	expect(m.deliver("transient")).toBe("pending");
	env.now += 2000;
	expect(m.deliver("transient")).toBe("dead");
	env.now += day;
	expect(m.deliver()).toBeUndefined();
	expect(m.status().notices).toEqual([{ state: "dead", n: 1 }]);
	expect(m.status().incidents).toHaveLength(1);
});

test.each(["expiry", "revocation"])(
	"daily retention, pilot %s and restore quarantine",
	async (mode) => {
		using operator = memory();
		using usage = memory();
		using evidence = memory();
		using queue = memory();
		const source = { operator, usage, evidence, queue };
		const owner = plan.owner;
		const id = randomUUID();
		const { env, m } = setup(queue);
		const clock = () => env.now;
		const sweep = maintenance(source, owner, actor, clock);
		const pilots = fixturePilots(operator, evidence, usage, owner, actor, {
			clock,
			credentialPresent: () => true,
		});
		const expires = start + day;
		const action = (action: string, fields = {}) =>
			pilots.action({ action, id, ...fields });
		action("pilot-quote", {
			quote: "fixture-quote",
			agreement: "fixture-agreement",
			totalCents: 10,
			expires,
		});
		action("pilot-invoice", { invoice: "fixture-invoice", due: expires });
		action("pilot-payment", {
			invoice: "fixture-invoice",
			receipt: "fixture-receipt",
			cents: 10,
		});
		action("pilot-authorize", {
			authorization: "fixture-scope",
			expires: start + 8 * day,
			recipe: "fixture-navigation-and-image-v1",
			secretRef: "fixture-secret-test",
		});
		action("pilot-activate");
		const store = evidenceStore(evidence, owner, clock);
		const key = randomUUID();
		store.begin(key);
		store.finish(key, key, "verified", capture);
		const interrupted = randomUUID();
		store.begin(interrupted);
		operatorState(operator, owner).start(interrupted, null, () => {});
		fixtureUsage(usage, start, 1000);
		usage
			.prepare("INSERT INTO fixture_usage(id,day,reserved) VALUES(?,?,?)")
			.run(interrupted, start / day, 100);
		expect(sweep()?.artifacts).toBe(0);
		expect(sweep()).toBeNull();
		expect(m.claim()).toBeDefined();
		const result = await recoveryDrill(
			source,
			plan,
			actor,
			() => {
				env.now += mode === "expiry" ? 7 * day : 5000;
				if (mode === "revocation") action("pilot-revoke");
			},
			clock,
		);
		expect(result.gapMs).toBe(mode === "expiry" ? 7 * day : 5000);
		expect(result.queue.stopped).toBe(1);
		expect(result.budget.reservedMs).toBe(mode === "expiry" ? 0 : 100);
		expect(Object.keys(result.manifest)).toHaveLength(4);
		console.info(
			"Disposable restore",
			result.restoreMs,
			"ms, synthetic gap",
			result.gapMs,
			"ms",
		);
		if (mode === "revocation")
			expect(store.read(key).artifacts[0]).toBeTruthy();
		expect(() => pilots.requireActive(id, env.now)).toThrow();
		env.now = start + 7 * day;
		expect(maintenance(source, owner, actor, clock)()?.artifacts).toBe(1);
		expect(sweep()).toBeNull();
		expect(
			operator.prepare("SELECT secret_ref FROM i09_pilot").get()?.secret_ref,
		).toBeNull();
		expect(() => store.read(key)).toThrow("Missing or corrupt evidence");
	},
);

test("independent readiness, frozen weekly gaps, sink timeout and rollback pause", () => {
	using db = memory();
	expect(probe(db, start).ready).toBe(false);
	const { m, env, run, open } = setup(db);
	m.tick();
	expect(probe(db, start).ready).toBe(true);
	const first = run(fixed);
	expect(probe(db, start + 60000).ready).toBe(false);
	expect(m.approveWeek(actor, first)).toBe(false);
	env.now += 6 * day;
	run(fixed);
	expect(m.approveWeek(actor, first)).toBe(true);
	expect(m.approveWeek(actor, first)).toBe(false);
	expect(
		String(db.prepare("SELECT body FROM i11_digest").get()?.body),
	).toContain('"missed","n":5');
	m.tick();
	expect(m.deliver("unknown")).toBe("unknown");
	expect(probe(db, env.now).ready).toBe(false);
	m.pause();
	env.now += day;
	expect(open().claim()).toBeUndefined();
	expect(
		db
			.prepare("SELECT state FROM i11_notice WHERE recipient='fixture-v1'")
			.get()?.state,
	).toBe("revoked");
});
test("changed evidence cannot support verification", () => {
	using db = memory();
	const { env, m, run } = setup(db);
	const first = run(capture);
	env.now += day;
	const second = run(capture);
	db.prepare("UPDATE i11_attempt SET evidence='{}' WHERE slot=?").run(first);
	expect(() => m.review(actor, 1, "verify", second)).toThrow();
	expect(m.status().incidents[0]?.state).toBe("candidate");
});

test("review requires the authorized actor and evidence expires without losing history", () => {
	using db = memory();
	const { env, run } = setup(db);
	const reviewer = monitor(
		db,
		plan,
		(_p, _n, action, who) => action !== "review" || who === actor,
		() => env.now,
	);
	run(capture);
	expect(() => reviewer.inspectIncident("local-operator-42", 1)).toThrow();
	expect(reviewer.inspectIncident(actor, 1)[0]?.observation).toEqual(
		capture.observation.routes[1],
	);
	env.now += 7 * day;
	reviewer.tick();
	expect(reviewer.inspectIncident(actor, 1)[0]?.observation).toBeNull();
	expect(
		db.prepare("SELECT evidence FROM i11_attempt").get()?.evidence,
	).toBeNull();
});
test("a full 31-slot term stays bounded under duplicate ticks and rate denial", () => {
	using db = memory();
	const { m, env, run } = setup(db, {
		...plan,
		days: 31,
		ends: start + 31 * day,
		attempts: 31,
	});
	const denied = structuredClone(fixed);
	denied.observation.routes[1] = [429, "/missing", false, false];
	denied.responses["/missing"] = 429;
	const began = performance.now();
	for (let i = 0; i < 31; i++) {
		env.now = start + i * day;
		m.tick();
		m.tick();
		expect(m.status().reservedAttempts).toBe(1);
		run(i === 0 ? denied : fixed);
		expect(m.claim()).toBeUndefined();
	}
	const result = m.status();
	expect(result.settledAttempts).toBe(31);
	expect(result.remainingAttempts).toBe(0);
	expect(result.expected).toBe(31);
	expect(result.completed?.n).toBe(30);
	expect(result.coverage).toContainEqual({ state: "blocked", n: 1 });
	expect(result.incidents).toHaveLength(0);
	console.info(
		"31 slots, 30 valid, 1 blocked, paid spend 0, elapsed ms",
		Math.ceil(performance.now() - began),
	);
});

test("atomic redacted local sink and delivery rollback on storage fault", () => {
	using db = memory();
	const { m, env, run } = setup(db);
	run(capture);
	env.now += day;
	const last = run(capture);
	expect(m.review(actor, 1, "verify", last)).toBe(true);
	expect(m.deliver("invalid")).toBe("dead");
	db.exec(
		"CREATE TRIGGER fail BEFORE INSERT ON i11_sink BEGIN SELECT raise(ABORT,'offline');END",
	);
	expect(() => m.deliver()).toThrow();
	expect(m.status().notices).toContainEqual({ state: "pending", n: 1 });
	db.exec("DROP TRIGGER fail");
	expect(m.deliver()).toBe("delivered");
	expect(m.deliver()).toBeUndefined();
	const body = String(db.prepare("SELECT body FROM i11_sink").get()?.body);
	expect(JSON.parse(body)).toMatchObject({
		channel: "local",
		property: plan.owner.propertyId,
		recipient: "fixture-v1",
		status: "verify",
	});
	expect(body).not.toMatch(/actor|observation|responses|configuration|holder/);
});

test("fresh repeats can verify after retention and suppression cancels queued alerts", () => {
	using db = memory();
	const { m, env, run } = setup(db);
	run(capture);
	env.now += 7 * day;
	run(capture);
	env.now += day;
	const fresh = run(capture);
	expect(m.review(actor, 1, "verify", fresh)).toBe(true);
	expect(m.review(actor, 1, "suppress", fresh)).toBe(true);
	expect(
		db
			.prepare("SELECT state FROM i11_notice WHERE recipient='fixture-v1'")
			.get()?.state,
	).toBe("suppressed");
	env.now += 3600000;
	while (m.deliver() !== undefined) {}
	expect(
		db
			.prepare(
				"SELECT count(*) n FROM i11_sink WHERE json_extract(body,'$.recipient')='fixture-v1'",
			)
			.get()?.n,
	).toBe(0);
});
