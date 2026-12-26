import type { DatabaseSync } from "node:sqlite";
import { z } from "zod";
import type { Fixture } from "../../packages/contracts/fixture.js";
import { reports } from "../../packages/persistence/report.js";
import { renderReport } from "../../packages/reports/render.js";
import { fixtureReservationMs } from "../runner/run.js";

const id = z.uuidv4();
const ref = z.string().regex(/^fixture-[a-z0-9-]{1,40}$/);
const cents = z.int().min(1).max(10000000);
const time = z.int().positive().max(8.64e15);
const day = 86400000;
export const journey = Object.freeze({
	id: "fixture-navigation-and-image-v1",
	profile: "offline-qemu",
	target: "http://127.0.0.1:8080/",
	method: "GET",
	expected: "Details return HTTP 200 and the required image loads",
});
export const pilotActions = [
	z.strictObject({
		action: z.literal("pilot-quote"),
		id,
		quote: ref,
		agreement: ref,
		totalCents: cents,
		expires: time,
	}),
	z.strictObject({
		action: z.literal("pilot-invoice"),
		id,
		invoice: ref,
		due: time,
	}),
	z.strictObject({
		action: z.literal("pilot-payment"),
		id,
		invoice: ref,
		receipt: ref,
		cents,
	}),
	z.strictObject({
		action: z.literal("pilot-authorize"),
		id,
		authorization: ref,
		expires: time,
		recipe: z.literal(journey.id),
		secretRef: ref.nullable(),
	}),
	z.strictObject({ action: z.literal("pilot-activate"), id }),
	z.strictObject({ action: z.literal("pilot-revoke"), id }),
	z.strictObject({
		action: z.literal("pilot-effort"),
		id,
		key: id,
		minutes: z.int().min(1).max(480),
	}),
] as const;
const command = z.discriminatedUnion("action", pilotActions);
export type PilotPorts = {
	credentialPresent?: (owner: Readonly<Fixture>, reference: string) => boolean;
	viewerAllowed?: (
		credential: unknown,
		owner: Readonly<Fixture>,
		pilotId: string,
	) => boolean;
	clock?: () => number;
};
type Pilot = {
	id: string;
	quote: string;
	agreement: string;
	total: number;
	quote_end: number;
	plan: string;
	catalog: string;
	invoice: string | null;
	due: number | null;
	authorization: string | null;
	auth_end: number | null;
	recipe: string | null;
	secret_ref: string | null;
	started: number | null;
	ends: number | null;
	revoked: number | null;
};
type Reservation = { pilot: string; run: string; at: number };

export function fixturePilots(
	db: DatabaseSync,
	evidence: DatabaseSync,
	usage: DatabaseSync,
	owner: Fixture,
	actor: string,
	ports: PilotPorts = {},
) {
	if (!/^local-operator-\d{1,10}$/.test(actor))
		throw Error("Fixture operator required");
	const keys = [owner.tenantId, owner.projectId, owner.propertyId] as const;
	const scope = JSON.stringify(keys);
	const fixtureScope = Object.freeze({
		...owner,
		catalog: Object.freeze({ ...owner.catalog }),
	});
	db.exec(`PRAGMA foreign_keys=ON; PRAGMA busy_timeout=2000;
 CREATE TABLE IF NOT EXISTS i09_clock(scope TEXT PRIMARY KEY, observed INTEGER NOT NULL) STRICT;
 CREATE TABLE IF NOT EXISTS i09_pilot(
  scope TEXT NOT NULL,id TEXT NOT NULL,quote TEXT NOT NULL UNIQUE,agreement TEXT NOT NULL,
  total INTEGER NOT NULL,quote_end INTEGER NOT NULL,plan TEXT NOT NULL,catalog TEXT NOT NULL,
  invoice TEXT UNIQUE,due INTEGER,authorization TEXT UNIQUE,auth_end INTEGER,recipe TEXT,secret_ref TEXT,
  started INTEGER,ends INTEGER,revoked INTEGER,PRIMARY KEY(scope,id)
 ) STRICT;
 CREATE TABLE IF NOT EXISTS i09_receipt(
  receipt TEXT PRIMARY KEY,scope TEXT NOT NULL,pilot TEXT NOT NULL,cents INTEGER NOT NULL,
  actor TEXT NOT NULL,at INTEGER NOT NULL,FOREIGN KEY(scope,pilot) REFERENCES i09_pilot(scope,id)
 ) STRICT;
 CREATE TABLE IF NOT EXISTS i09_reservation(
  scope TEXT NOT NULL,pilot TEXT NOT NULL,run TEXT NOT NULL UNIQUE,at INTEGER NOT NULL,
  PRIMARY KEY(scope,pilot),FOREIGN KEY(scope,pilot) REFERENCES i09_pilot(scope,id)
 ) STRICT;
 CREATE TABLE IF NOT EXISTS i09_effort(
  scope TEXT NOT NULL,pilot TEXT NOT NULL,id TEXT NOT NULL,minutes INTEGER NOT NULL,actor TEXT NOT NULL,at INTEGER NOT NULL,
  PRIMARY KEY(scope,pilot,id),FOREIGN KEY(scope,pilot) REFERENCES i09_pilot(scope,id)
 ) STRICT;
 CREATE TABLE IF NOT EXISTS i09_event(
  scope TEXT NOT NULL,pilot TEXT NOT NULL,event TEXT NOT NULL,actor TEXT NOT NULL,at INTEGER NOT NULL,
  FOREIGN KEY(scope,pilot) REFERENCES i09_pilot(scope,id)
 ) STRICT;`);
	const observed = db.prepare("SELECT observed FROM i09_clock WHERE scope=?");
	const persist = db.prepare(`INSERT INTO i09_clock VALUES (?,?)
 ON CONFLICT(scope) DO UPDATE SET observed=excluded.observed WHERE observed<excluded.observed`);
	const clock = () => {
		const now = time.parse((ports.clock ?? Date.now)());
		return Math.max(now, Number(observed.get(scope)?.observed ?? 0));
	};
	const observe = () => {
		const now = clock();
		persist.run(scope, now);
		db.prepare(`UPDATE i09_pilot SET secret_ref=NULL WHERE scope=? AND secret_ref IS NOT NULL
 AND (revoked IS NOT NULL OR ends<=? OR auth_end<=?)`).run(scope, now, now);
		return clock();
	};
	const report = reports(evidence, owner, clock);
	const get = (value: string) =>
		db
			.prepare("SELECT * FROM i09_pilot WHERE scope=? AND id=?")
			.get(scope, value) as Pilot | undefined;
	const reservation = (key: string) =>
		db
			.prepare(
				"SELECT pilot,run,at FROM i09_reservation WHERE scope=? AND run=?",
			)
			.get(scope, key) as Reservation | undefined;
	const forPilot = (pilot: string) =>
		db
			.prepare(
				"SELECT pilot,run,at FROM i09_reservation WHERE scope=? AND pilot=?",
			)
			.get(scope, pilot) as Reservation | undefined;
	const paid = (pilot: string) =>
		Number(
			db
				.prepare(
					"SELECT coalesce(sum(cents),0) AS total FROM i09_receipt WHERE scope=? AND pilot=?",
				)
				.get(scope, pilot)?.total,
		);
	const record = (pilot: string, event: string, at: number) =>
		db
			.prepare("INSERT INTO i09_event VALUES(?,?,?,?,?)")
			.run(scope, pilot, event, actor, at);
	function requirePilot(value: string) {
		const pilot = get(value);
		if (!pilot) throw Error("Fixture pilot unavailable");
		return pilot;
	}
	function permitted(pilot: Pilot, now: number) {
		return (
			pilot.revoked === null &&
			pilot.authorization !== null &&
			pilot.auth_end !== null &&
			pilot.auth_end > now &&
			pilot.recipe === journey.id &&
			pilot.plan === fixtureScope.catalog.plan &&
			pilot.catalog === fixtureScope.catalog.version &&
			(pilot.secret_ref === null ||
				ports.credentialPresent?.(fixtureScope, pilot.secret_ref) === true)
		);
	}
	function active(pilot: Pilot, now: number) {
		return (
			permitted(pilot, now) &&
			pilot.started !== null &&
			pilot.started <= now &&
			pilot.ends !== null &&
			now < pilot.ends &&
			paid(pilot.id) === pilot.total
		);
	}
	function change(input: unknown) {
		const request = command.parse(input);
		const now = clock();
		if (request.action === "pilot-quote") {
			const existing = get(request.id);
			if (existing) {
				if (
					existing.quote !== request.quote ||
					existing.agreement !== request.agreement ||
					existing.total !== request.totalCents ||
					existing.quote_end !== request.expires
				)
					throw Error("Fixture quote conflict");
				return { ok: true };
			}
			if (request.expires <= now) throw Error("Fixture quote expired");
			db.prepare(
				"INSERT INTO i09_pilot(scope,id,quote,agreement,total,quote_end,plan,catalog) VALUES(?,?,?,?,?,?,?,?)",
			).run(
				scope,
				request.id,
				request.quote,
				request.agreement,
				request.totalCents,
				request.expires,
				fixtureScope.catalog.plan,
				fixtureScope.catalog.version,
			);
		} else {
			const pilot = requirePilot(request.id);
			switch (request.action) {
				case "pilot-invoice":
					if (pilot.invoice === request.invoice && pilot.due === request.due)
						return { ok: true };
					if (
						pilot.invoice ||
						now >= pilot.quote_end ||
						request.due <= now ||
						pilot.revoked !== null
					)
						throw Error("Fixture invoice unavailable");
					db.prepare(
						"UPDATE i09_pilot SET invoice=?,due=? WHERE scope=? AND id=?",
					).run(request.invoice, request.due, scope, pilot.id);
					break;
				case "pilot-payment": {
					if (pilot.invoice !== request.invoice)
						throw Error("Fixture invoice mismatch");
					const prior = db
						.prepare(
							"SELECT cents FROM i09_receipt WHERE scope=? AND pilot=? AND receipt=?",
						)
						.get(scope, pilot.id, request.receipt);
					if (prior?.cents === request.cents) return { ok: true };
					if (prior || paid(pilot.id) + request.cents > pilot.total)
						throw Error("Fixture payment conflict");
					db.prepare("INSERT INTO i09_receipt VALUES(?,?,?,?,?,?)").run(
						request.receipt,
						scope,
						pilot.id,
						request.cents,
						actor,
						now,
					);
					break;
				}
				case "pilot-authorize":
					if (
						pilot.authorization === request.authorization &&
						pilot.auth_end === request.expires &&
						pilot.secret_ref === request.secretRef
					)
						return { ok: true };
					if (
						pilot.authorization ||
						pilot.revoked !== null ||
						request.expires <= now ||
						(request.secretRef &&
							ports.credentialPresent?.(fixtureScope, request.secretRef) !==
								true)
					)
						throw Error("Fixture authorization unavailable");
					db.prepare(
						"UPDATE i09_pilot SET authorization=?,auth_end=?,recipe=?,secret_ref=? WHERE scope=? AND id=?",
					).run(
						request.authorization,
						request.expires,
						request.recipe,
						request.secretRef,
						scope,
						pilot.id,
					);
					break;
				case "pilot-activate":
					if (pilot.started !== null) {
						if (!active(pilot, now)) throw Error("Fixture service unavailable");
						return { ok: true };
					}
					if (
						now >= pilot.quote_end ||
						paid(pilot.id) !== pilot.total ||
						!permitted(pilot, now) ||
						(pilot.auth_end ?? 0) < now + 7 * day ||
						db
							.prepare(
								"SELECT 1 FROM i09_pilot WHERE scope=? AND revoked IS NULL AND ends>? LIMIT 1",
							)
							.get(scope, now)
					)
						throw Error("Fixture activation unavailable");
					db.prepare(
						"UPDATE i09_pilot SET started=?,ends=? WHERE scope=? AND id=?",
					).run(now, now + 7 * day, scope, pilot.id);
					break;
				case "pilot-revoke":
					if (pilot.revoked !== null) return { ok: true };
					db.prepare(
						"UPDATE i09_pilot SET revoked=?,secret_ref=NULL WHERE scope=? AND id=?",
					).run(now, scope, pilot.id);
					break;
				case "pilot-effort": {
					const prior = db
						.prepare(
							"SELECT minutes FROM i09_effort WHERE scope=? AND pilot=? AND id=?",
						)
						.get(scope, pilot.id, request.key);
					if (prior?.minutes === request.minutes) return { ok: true };
					db.prepare("INSERT INTO i09_effort VALUES(?,?,?,?,?,?)").run(
						scope,
						pilot.id,
						request.key,
						request.minutes,
						actor,
						now,
					);
					break;
				}
			}
		}
		record(request.id, request.action, now);
		return { ok: true };
	}
	return {
		clock,
		observe,
		action(input: unknown) {
			observe();
			db.exec("BEGIN IMMEDIATE");
			try {
				const result = change(input);
				db.exec("COMMIT");
				return result;
			} catch (error) {
				db.exec("ROLLBACK");
				throw error;
			}
		},
		reservation,
		// Called inside the existing operator job transaction. Reservation and job commit together.
		reserve(pilotId: string, runId: string) {
			const pilot = requirePilot(pilotId);
			const now = clock();
			if (
				!active(pilot, now) ||
				Math.min(pilot.auth_end ?? 0, pilot.ends ?? 0) - now <
					fixtureReservationMs ||
				forPilot(pilot.id)
			)
				throw Error("Fixture verification unavailable");
			db.prepare("INSERT INTO i09_reservation VALUES(?,?,?,?)").run(
				scope,
				pilot.id,
				runId,
				now,
			);
			record(pilot.id, "fixture-verification-reserved", now);
		},
		requireActive(pilotId: string, now: number, duration = 0) {
			const pilot = requirePilot(pilotId);
			if (!active(pilot, now) || (pilot.ends ?? 0) - now < duration)
				throw Error("Fixture pilot unavailable");
			return pilot.authorization;
		},
		close(pilotId: string, now: number) {
			requirePilot(pilotId);
			db.prepare(
				"UPDATE i09_pilot SET revoked=?,secret_ref=NULL WHERE scope=? AND id=? AND revoked IS NULL",
			).run(now, scope, pilotId);
			record(pilotId, "fixture-closeout", now);
		},
		baseline(pilotId: string) {
			requirePilot(pilotId);
			return forPilot(pilotId)?.run;
		},
		requireStarted(pilotId: string) {
			if (requirePilot(pilotId).started === null)
				throw Error("Pilot never started");
		},
		allowed(runId: string, now: number) {
			const row = reservation(runId);
			return !!row && active(requirePilot(row.pilot), now);
		},
		status(value: string, now: number) {
			const pilot = requirePilot(value);
			const received = paid(value);
			const row = forPilot(value);
			const meter =
				row &&
				usage
					.prepare(
						"SELECT reserved,elapsed,outcome FROM fixture_usage WHERE id=?",
					)
					.get(row.run);
			const artifact =
				row &&
				evidence
					.prepare(
						"SELECT bytes FROM i04_artifact WHERE tenant=? AND project=? AND property=? AND attempt=?",
					)
					.get(...keys, row.run);
			const minutes = db
				.prepare(
					"SELECT sum(minutes) AS total FROM i09_effort WHERE scope=? AND pilot=?",
				)
				.get(scope, value)?.total;
			return {
				id: value,
				plan: pilot.plan,
				catalog: pilot.catalog,
				fixtureOnly: true,
				quote: pilot.quote,
				invoice: pilot.invoice,
				agreement: pilot.agreement,
				currency: "USD",
				totalCents: pilot.total,
				received,
				payment:
					received === pilot.total
						? "confirmed"
						: received
							? "partial"
							: pilot.invoice
								? "unpaid"
								: "not-invoiced",
				overdue:
					pilot.due !== null && now >= pilot.due && received < pilot.total,
				scope: pilot.authorization,
				authorizationExpiry: pilot.auth_end,
				authorized: permitted(pilot, now),
				state:
					pilot.revoked !== null
						? "revoked"
						: pilot.ends !== null && pilot.ends <= now
							? "expired"
							: active(pilot, now)
								? "fixture-active"
								: "held",
				ends: pilot.ends,
				run: row?.run ?? null,
				meter: meter ?? null,
				retainedEvidenceBytes: artifact?.bytes ?? null,
				operatorMinutes: minutes ?? null,
				paidProviderSpendMicroUsd: 0,
			};
		},
		list() {
			return db
				.prepare(
					"SELECT id FROM i09_pilot WHERE scope=? ORDER BY rowid DESC LIMIT 50",
				)
				.all(scope)
				.map((row) => String(row.id));
		},
		viewer(
			credential: unknown,
			pilotId: string,
			snapshotId: string,
			ownsAudit: (audit: string) => boolean,
		) {
			const pilot = requirePilot(pilotId);
			if (
				ports.viewerAllowed?.(credential, fixtureScope, pilotId) !== true ||
				!active(pilot, clock())
			)
				throw Error("Fixture report unavailable");
			return report.withApproved(snapshotId, false, (snapshot) => {
				if (
					!active(requirePilot(pilotId), clock()) ||
					forPilot(pilotId)?.run !== snapshot.content.audit ||
					!ownsAudit(snapshot.content.audit) ||
					snapshot.content.outcome !== "verified" ||
					!snapshot.content.sourceEvidence.length
				)
					throw Error("Fixture report unavailable");
				return renderReport(snapshot, "html");
			});
		},
	};
}
