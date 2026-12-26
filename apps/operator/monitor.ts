import { createHash, randomUUID } from "node:crypto";
import type { DatabaseSync } from "node:sqlite";
import { findings } from "../../packages/checks/confirmation.js";
import { fixtureEvidence } from "../../packages/contracts/evidence.js";
import { evidenceRetentionMs } from "../../packages/persistence/evidence.js";
import { type Plan, schedule, slots } from "./schedule.js";

type Access = (
	plan: Plan,
	now: number,
	action: "observe" | "review" | "recipient",
	actor?: string,
) => boolean;
type Job = {
	slot: string;
	due: number;
	state: string;
	fence: number;
	lease: number;
	deadline: number;
	holder: string;
	available: number;
};
type Ticket = Pick<Job, "slot" | "fence" | "holder">;
const hash = (body: string) => createHash("sha256").update(body).digest("hex");
const leaseMs = 10000;
const backoff = () => 1000 + Math.floor(Math.random() * 1000);
const pending = "state IN ('waiting','gap','queued','running')";
const schema = `
PRAGMA busy_timeout=3000;
CREATE TABLE IF NOT EXISTS i11_control(
 id INTEGER PRIMARY KEY CHECK(id=1), plan TEXT NOT NULL, observed INTEGER NOT NULL,
 stopped INTEGER DEFAULT 0, circuit TEXT DEFAULT 'closed', probeAt INTEGER DEFAULT 0, tick INTEGER
) STRICT;
CREATE TABLE IF NOT EXISTS i11_job(
 slot TEXT PRIMARY KEY, due INTEGER NOT NULL,state TEXT NOT NULL,available INTEGER NOT NULL,
 deadline INTEGER NOT NULL, fence INTEGER DEFAULT 0,holder TEXT,lease INTEGER, finished INTEGER
) STRICT;
CREATE INDEX IF NOT EXISTS i11_due ON i11_job(state,available);
CREATE UNIQUE INDEX IF NOT EXISTS i11_active ON i11_job((1)) WHERE state='running';
CREATE TABLE IF NOT EXISTS i11_attempt(
 slot TEXT,fence INTEGER,started INTEGER,finished INTEGER,result TEXT,evidence TEXT,digest TEXT,
 PRIMARY KEY(slot,fence)
) STRICT;
CREATE TABLE IF NOT EXISTS i11_incident(
 id INTEGER PRIMARY KEY, fingerprint TEXT,state TEXT,firstSlot TEXT,lastSlot TEXT,count INTEGER,
 suppressedUntil INTEGER DEFAULT 0, recurrenceOf INTEGER REFERENCES i11_incident(id)
) STRICT;
CREATE TABLE IF NOT EXISTS i11_event(
 id INTEGER PRIMARY KEY, incident INTEGER,slot TEXT,kind TEXT,at INTEGER,actor TEXT
) STRICT;
CREATE TABLE IF NOT EXISTS i11_notice(
 event INTEGER PRIMARY KEY, recipient TEXT, state TEXT, available INTEGER,tries INTEGER DEFAULT 0
) STRICT;
CREATE TABLE IF NOT EXISTS i11_digest(firstSlot TEXT PRIMARY KEY,body TEXT,approved INTEGER) STRICT;
CREATE TABLE IF NOT EXISTS i11_sink(event INTEGER PRIMARY KEY, delivered INTEGER, body TEXT NOT NULL) STRICT;`;

// One isolated SQLite ledger per approved rehearsal. No network, browser,
// credentials or customer endpoints. Jobs are the transactional work outbox.
export function monitor(
	db: DatabaseSync,
	input: Plan,
	access: Access,
	clock = Date.now,
) {
	const plan = schedule.parse(input);
	const binding = JSON.stringify(plan);
	const rows = slots(plan);
	db.exec(schema);
	const sql = (s: string) => db.prepare(s);
	function tx<T>(work: (now: number) => T) {
		db.exec("BEGIN IMMEDIATE");
		try {
			const now = clock();
			const c = sql("SELECT * FROM i11_control").get();
			if (
				!Number.isSafeInteger(now) ||
				now <= 0 ||
				(c && (c.plan !== binding || Number(c.observed) > now))
			)
				throw Error("Invalid rehearsal or clock");
			if (!c) {
				sql("INSERT INTO i11_control(id,plan,observed) VALUES(1,?,?)").run(
					binding,
					now,
				);
				for (const r of rows)
					sql(
						"INSERT INTO i11_job(slot,due,state,available,deadline) VALUES(?,?,?,?,?)",
					).run(
						r.slot,
						r.due,
						r.gap ? "gap" : "waiting",
						r.due,
						Math.min(plan.ends, r.due + 1800000),
					);
			}
			sql("UPDATE i11_control SET observed=?").run(now);
			const value = work(now);
			db.exec("COMMIT");
			return value;
		} catch (e) {
			db.exec("ROLLBACK");
			throw e;
		}
	}
	function allowed(
		now: number,
		action: Parameters<Access>[2] = "observe",
		actor?: string,
	) {
		try {
			return (
				now >= plan.starts &&
				now < plan.ends &&
				!sql("SELECT stopped FROM i11_control").get()?.stopped &&
				access(structuredClone(plan), now, action, actor) === true
			);
		} catch {
			return false;
		}
	}
	function event(
		slot: string,
		kind: string,
		now: number,
		incident: number | null = null,
		actor = "system",
		recipient = "operator",
	) {
		const id = sql(
			"INSERT INTO i11_event(incident,slot,kind,at,actor) VALUES(?,?,?,?,?)",
		).run(incident, slot, kind, now, actor).lastInsertRowid;
		if (recipient)
			sql(
				"INSERT INTO i11_notice(event,recipient,state,available) VALUES(?,?,'pending',?)",
			).run(id, recipient, now);
	}
	function stop(now: number) {
		if (control()?.stopped) return;
		event("term", "stopped", now);
		sql("UPDATE i11_control SET stopped=1").run();
		sql(
			"UPDATE i11_attempt SET finished=?,result='cancelled' WHERE finished IS NULL",
		).run(now);
		sql(
			`UPDATE i11_job SET state='cancelled',finished=?,fence=fence+1,holder=NULL,lease=NULL WHERE ${pending}`,
		).run(now);
		sql(
			"UPDATE i11_notice SET state='revoked' WHERE recipient='fixture-v1' AND state='pending'",
		).run();
	}
	function control() {
		return sql("SELECT * FROM i11_control").get();
	}
	function finish(
		j: Job,
		result: string,
		now: number,
		body: string | null = null,
	) {
		const infra = result === "infra" || result === "lost";
		const next = now + backoff();
		const eligible =
			infra &&
			j.fence === 1 &&
			next < j.deadline &&
			control()?.circuit !== "half-open";
		const retry = eligible && !full();
		if (j.state === "running") {
			sql(
				"UPDATE i11_attempt SET finished=?,result=?,evidence=?,digest=? WHERE slot=? AND fence=? AND finished IS NULL",
			).run(now, result, body, body ? hash(body) : null, j.slot, j.fence);
			if ((infra && !retry) || result === "unknown" || result === "blocked") {
				sql("UPDATE i11_control SET circuit='open',probeAt=?").run(
					now + 300000,
				);
			} else if (control()?.circuit === "half-open") {
				sql("UPDATE i11_control SET circuit=? ,probeAt=?").run(
					result === "pass" || result === "candidate" ? "closed" : "open",
					now + 300000,
				);
			}
		}
		sql(
			"UPDATE i11_job SET state=?,available=?,finished=?,holder=NULL,lease=NULL WHERE slot=?",
		).run(
			retry ? "queued" : eligible ? "budget" : result,
			retry ? next : now,
			retry ? null : now,
			j.slot,
		);
		if (eligible && !retry) event(j.slot, "budget", now);
		if (result !== "pass" && result !== "candidate") event(j.slot, result, now);
	}
	// Each queued row holds one attempt unit until dispatch or cancellation.
	function full() {
		return (
			Number(
				sql(
					"SELECT (SELECT count(*) FROM i11_attempt)+(SELECT count(*) FROM i11_job WHERE state='queued') n",
				).get()?.n,
			) >= plan.attempts
		);
	}
	function reconcile(now: number) {
		sql(
			"UPDATE i11_attempt SET evidence=NULL WHERE evidence IS NOT NULL AND finished<=?",
		).run(now - evidenceRetentionMs);
		if (now < plan.starts || control()?.stopped) return;
		if (now >= plan.ends) {
			for (const j of sql(
				`SELECT * FROM i11_job WHERE ${pending} AND state<>'running'`,
			).all() as Job[])
				finish(j, j.state === "gap" ? "dst-skipped" : "missed", now);
			stop(now);
			return;
		}
		if (!allowed(now)) {
			stop(now);
			return;
		}
		for (const j of sql(
			`SELECT * FROM i11_job WHERE ${pending} AND due<=? ORDER BY due`,
		).all(now) as Job[]) {
			if (j.state === "gap") finish(j, "dst-skipped", now);
			else if (j.state === "running") {
				if (now >= j.lease) finish(j, "lost", now);
			} else if (now >= j.deadline) finish(j, "missed", now);
			else if (j.state === "waiting" && full()) finish(j, "budget", now);
			else if (j.state === "waiting")
				sql("UPDATE i11_job SET state='queued' WHERE slot=?").run(j.slot);
		}
	}
	function current(t: Ticket, now: number) {
		reconcile(now);
		return sql(
			"SELECT * FROM i11_job WHERE slot=? AND holder=? AND fence=? AND state='running' AND lease>?",
		).get(t.slot, t.holder, t.fence, now) as Job | undefined;
	}
	function group(j: Job, body: string, now: number) {
		const data = fixtureEvidence.parse(JSON.parse(body));
		const key = JSON.stringify([
			plan.owner.propertyId,
			plan.recipe,
			data.configuration,
			data.fixture,
			data.policy,
			data.browser,
		]);
		const prior = sql(
			"SELECT * FROM i11_incident WHERE fingerprint=? ORDER BY id DESC LIMIT 1",
		).get(key);
		if (!prior || prior.state === "fixed" || prior.state === "dismissed") {
			const id = sql(
				"INSERT INTO i11_incident(fingerprint,state,firstSlot,lastSlot,count,recurrenceOf) VALUES(?,'candidate',?,?,1,?)",
			).run(
				key,
				j.slot,
				j.slot,
				prior?.state === "fixed" ? (prior.id ?? null) : null,
			).lastInsertRowid;
			event(
				j.slot,
				prior?.state === "fixed" ? "recurrence-candidate" : "candidate",
				now,
				Number(id),
			);
		} else {
			sql("UPDATE i11_incident SET lastSlot=?,count=count+1 WHERE id=?").run(
				j.slot,
				Number(prior.id),
			);
			event(j.slot, "repeat", now, Number(prior.id), "system", "");
		}
	}
	function sample(slot: string, now: number) {
		const a = sql(
			"SELECT evidence,digest FROM i11_attempt WHERE slot=? AND evidence IS NOT NULL AND finished>?",
		).get(slot, now - evidenceRetentionMs);
		if (typeof a?.evidence !== "string" || hash(a.evidence) !== a.digest)
			throw Error("Evidence unavailable");
		return fixtureEvidence.parse(JSON.parse(a.evidence));
	}
	tx(() => undefined);
	return {
		tick: () =>
			tx((now) => {
				reconcile(now);
				sql("UPDATE i11_control SET tick=?").run(now);
			}),
		pause: () => tx(stop),
		claim: () =>
			tx((now) => {
				reconcile(now);
				if (
					!allowed(now) ||
					sql("SELECT 1 FROM i11_job WHERE state='running'").get()
				)
					return;
				const j = sql(
					"SELECT * FROM i11_job WHERE state='queued' AND available<=? ORDER BY due LIMIT 1",
				).get(now) as Job | undefined;
				if (!j) return;
				const c = control();
				if (c?.circuit === "open" && now < Number(c.probeAt)) {
					finish(j, "circuit", now);
					return;
				}
				if (
					Number(sql("SELECT count(*) n FROM i11_attempt").get()?.n) >=
					plan.attempts
				) {
					finish(j, "budget", now);
					return;
				}
				if (c?.circuit === "open")
					sql("UPDATE i11_control SET circuit='half-open'").run();
				const holder = randomUUID(),
					fence = j.fence + 1;
				sql(
					"UPDATE i11_job SET state='running',holder=?,lease=?,fence=? WHERE slot=?",
				).run(holder, Math.min(now + leaseMs, j.deadline), fence, j.slot);
				sql("INSERT INTO i11_attempt(slot,fence,started) VALUES(?,?,?)").run(
					j.slot,
					fence,
					now,
				);
				return { slot: j.slot, fence, holder };
			}),
		heartbeat: (t: Ticket) =>
			tx((now) => {
				const j = current(t, now);
				if (!j) return false;
				sql("UPDATE i11_job SET lease=? WHERE slot=?").run(
					Math.min(j.deadline, now + leaseMs),
					t.slot,
				);
				return true;
			}),
		complete: (t: Ticket, observation: unknown) =>
			tx((now) => {
				const j = current(t, now);
				if (!j) return false;
				const parsed = fixtureEvidence.safeParse(observation);
				if (!parsed.success) {
					const result =
						observation === "infra" ||
						observation === "unknown" ||
						observation === "blocked"
							? observation
							: "inconclusive";
					finish(j, result, now);
				} else {
					const body = JSON.stringify(parsed.data);
					const result = findings(parsed.data)[0]?.state ?? "inconclusive";
					finish(j, result, now, body);
					if (result === "candidate") group(j, body, now);
				}
				return true;
			}),
		inspectIncident: (actor: string, id: number) =>
			tx((now) => {
				if (
					!/^local-operator-\d{1,10}$/.test(actor) ||
					!allowed(now) ||
					!allowed(now, "review", actor)
				)
					throw Error("Review unavailable");
				return sql(
					"SELECT slot,kind,at FROM i11_event WHERE incident=? ORDER BY id",
				)
					.all(id)
					.map((row) => ({
						...row,
						observation:
							["candidate", "recurrence-candidate", "repeat", "fixed"].includes(
								String(row.kind),
							) && Number(row.at) > now - evidenceRetentionMs
								? sample(String(row.slot), now).observation.routes[1]
								: null,
					}));
			}),
		review: (
			actor: string,
			id: number,
			decision: "verify" | "fixed" | "dismiss" | "suppress",
			slot: string,
		) =>
			tx((now) => {
				if (
					!/^local-operator-\d{1,10}$/.test(actor) ||
					!allowed(now) ||
					!allowed(now, "review", actor)
				)
					return false;
				const i = sql("SELECT * FROM i11_incident WHERE id=?").get(id);
				if (!i || i.state === "dismissed" || i.state === "fixed") return false;
				const last = String(i.lastSlot);
				const suppressPending = () =>
					sql(`UPDATE i11_notice SET state='suppressed' WHERE state='pending'
 AND recipient='fixture-v1' AND event IN (SELECT id FROM i11_event WHERE incident=?)`).run(
						id,
					);
				if (decision === "suppress") {
					sql("UPDATE i11_incident SET suppressedUntil=? WHERE id=?").run(
						now + 3600000,
						id,
					);
					suppressPending();
					event(last, "maintenance", now, id, actor, "");
					return true;
				}
				if (decision === "verify") {
					const previous =
						sql(`SELECT e.slot FROM i11_event e JOIN i11_attempt a ON a.slot=e.slot
 WHERE e.incident=? AND e.slot<? AND a.result='candidate' AND a.finished>?
 ORDER BY e.slot DESC LIMIT 1`).get(id, last, now - evidenceRetentionMs);
					if (
						i.state !== "candidate" ||
						slot !== last ||
						!previous ||
						findings(sample(String(previous.slot), now), sample(last, now))[0]
							?.state !== "reviewable"
					)
						return false;
				} else if (decision === "fixed") {
					if (i.state !== "verified" || slot <= last) return false;
					const before = sample(last, now),
						after = sample(slot, now);
					if (
						before.configuration !== after.configuration ||
						before.policy !== after.policy ||
						before.browser !== after.browser ||
						findings(after)[0]?.state !== "pass"
					)
						return false;
				} else if (decision !== "dismiss" || slot !== last) return false;
				if (decision === "dismiss") suppressPending();
				sql("UPDATE i11_incident SET state=? WHERE id=?").run(
					decision === "verify" ? "verified" : decision,
					id,
				);
				event(
					slot,
					decision,
					now,
					id,
					actor,
					decision === "dismiss" || Number(i.suppressedUntil) > now
						? ""
						: "fixture-v1",
				);
				return true;
			}),
		approveWeek: (actor: string, firstSlot: string) =>
			tx((now) => {
				if (
					!/^local-operator-\d{1,10}$/.test(actor) ||
					!allowed(now) ||
					!allowed(now, "review", actor)
				)
					return false;
				const offset = rows.findIndex((r) => r.slot === firstSlot);
				const last = rows[offset + 6];
				if (offset < 0 || offset % 7 || !last || now < last.due) return false;
				const counts = sql(
					"SELECT state,count(*) n FROM i11_job WHERE slot BETWEEN ? AND ? GROUP BY state",
				).all(firstSlot, last.slot);
				if (
					counts.reduce((n, c) => n + Number(c.n), 0) !== 7 ||
					counts.some((c) =>
						["waiting", "gap", "queued", "running"].includes(String(c.state)),
					)
				)
					return false;
				const incidents = sql(
					"SELECT incident,kind,slot FROM i11_event WHERE slot BETWEEN ? AND ? AND kind IN ('verify','fixed') ORDER BY id",
				).all(firstSlot, last.slot);
				const body = JSON.stringify({
					revision: plan.revision,
					zone: plan.zone,
					recipe: plan.recipe,
					firstSlot,
					last: last.slot,
					expected: 7,
					counts,
					incidents,
				});
				if (
					!sql(
						"INSERT INTO i11_digest VALUES(?,?,?) ON CONFLICT DO NOTHING",
					).run(firstSlot, body, now).changes
				)
					return false;
				event(firstSlot, "weekly", now, null, actor, "fixture-v1");
				return true;
			}),
		deliver: (fault: "transient" | "invalid" | "unknown" | null = null) =>
			tx((now) => {
				const n = sql(
					`SELECT n.*, e.kind, e.slot, e.incident, e.at, d.body
 FROM i11_notice n JOIN i11_event e ON e.id=n.event
 LEFT JOIN i11_digest d ON e.kind='weekly' AND d.firstSlot=e.slot
 WHERE n.state='pending' AND n.available<=? ORDER BY n.event LIMIT 1`,
				).get(now);
				if (!n) return;
				const id = Number(n.event);
				let state = "delivered";
				if (
					n.recipient !== "operator" &&
					(n.recipient !== "fixture-v1" ||
						!["verify", "fixed", "weekly"].includes(String(n.kind)) ||
						!allowed(now) ||
						!allowed(now, "recipient"))
				)
					state = "revoked";
				else if (fault === "unknown") state = "unknown";
				else if (fault === "transient" && n.tries === 0) state = "pending";
				else if (fault !== null) state = "dead";
				else {
					const body = JSON.stringify({
						channel: "local",
						recipient: n.recipient,
						property: plan.owner.propertyId,
						slot: n.slot,
						at: n.at,
						status: n.kind,
						incident: n.incident,
						summary: n.body ? JSON.parse(String(n.body)) : undefined,
						next:
							n.recipient === "operator"
								? "review coverage"
								: "review fixture record",
					});
					sql("INSERT INTO i11_sink VALUES(?,?,?)").run(id, now, body);
				}
				sql(
					"UPDATE i11_notice SET state=?,tries=tries+1,available=? WHERE event=?",
				).run(state, now + backoff(), id);
				return state;
			}),
		status: () =>
			tx((now) => ({
				lastTick: control()?.tick,
				circuit: control()?.circuit,
				reservedAttempts: sql(
					"SELECT count(*) n FROM i11_job WHERE state='queued'",
				).get()?.n,
				settledAttempts: sql(
					"SELECT count(*) n FROM i11_attempt WHERE finished IS NOT NULL",
				).get()?.n,
				lastPass: sql(
					"SELECT max(finished) t FROM i11_job WHERE state='pass'",
				).get()?.t,
				stopped: control()?.stopped,
				remainingAttempts:
					plan.attempts -
					Number(sql("SELECT count(*) n FROM i11_attempt").get()?.n) -
					Number(
						sql("SELECT count(*) n FROM i11_job WHERE state='queued'").get()?.n,
					),
				lagMs: sql(
					"SELECT coalesce(max(?-due),0) lag FROM i11_job WHERE state IN ('waiting','queued') AND due<=?",
				).get(now, now)?.lag,

				expected: sql("SELECT count(*) n FROM i11_job WHERE due<=?").get(now)
					?.n,
				completed: sql(
					"SELECT count(*) n,max(finished) latest FROM i11_job WHERE state IN ('candidate','pass')",
				).get(),
				coverage: sql(
					"SELECT state,count(*) n FROM i11_job GROUP BY state",
				).all(),
				attempts: sql(
					"SELECT result,count(*) n,sum(finished-started) ms FROM i11_attempt GROUP BY result",
				).all(),
				notices: sql(
					"SELECT state,count(*) n FROM i11_notice GROUP BY state",
				).all(),
				incidents: sql(
					"SELECT id,state,count,firstSlot,lastSlot,recurrenceOf FROM i11_incident",
				).all(),
				paidSpend: 0,
				requestedRuns: 0,
			})),
	};
}

// Independent, read-only probe. No implicit tick, disclosure of IDs or repair.
export function probe(db: DatabaseSync, now = Date.now()) {
	try {
		const c = db
			.prepare("SELECT observed,tick,stopped,circuit FROM i11_control")
			.get();
		const stuck = db
			.prepare(
				"SELECT 1 FROM i11_job WHERE (state='running' AND lease<=?) OR (state IN ('waiting','queued') AND deadline<=?) LIMIT 1",
			)
			.get(now, now);
		const failed = db
			.prepare(
				"SELECT 1 FROM i11_notice WHERE state IN ('dead','unknown') OR (state='pending' AND available<=?) LIMIT 1",
			)
			.get(now - 60000);
		return {
			live: true,
			ready:
				!!c &&
				Number.isSafeInteger(now) &&
				now >= Number(c.observed) &&
				c.tick !== null &&
				now - Number(c.tick) < 60000 &&
				!c.stopped &&
				c.circuit === "closed" &&
				!stuck &&
				!failed,
		};
	} catch {
		return { live: false, ready: false };
	}
}
