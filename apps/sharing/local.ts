import { createHash, randomBytes, randomUUID } from "node:crypto";
import type { DatabaseSync } from "node:sqlite";
import {
	type Owner,
	evidenceRetentionMs,
	requireId,
} from "../../packages/persistence/evidence.js";
import type { ApprovedReport } from "../../packages/contracts/report.js";
import { reports } from "../../packages/persistence/report.js";
import { renderReport } from "../../packages/reports/render.js";

const day = 86400000;
const sessionMs = 15 * 60000;
const secret = () => randomBytes(32).toString("hex");
const validSecret = (value: string) => /^[a-f0-9]{64}$/.test(value);
const hash = (value: string) =>
	createHash("sha256").update(value).digest("hex");
const headers = {
	"Cache-Control": "private, no-store",
	"X-Robots-Tag": "noindex, nofollow, noarchive",
	"Referrer-Policy": "no-referrer",
	"X-Content-Type-Options": "nosniff",
	"Content-Security-Policy":
		"default-src 'none'; style-src 'unsafe-inline'; base-uri 'none'; form-action 'none'; frame-ancestors 'none'",
};
const unavailable = () =>
	new Response("This report is no longer available.", { status: 404, headers });

type LocalPolicy = {
	environment: unknown;
	sharingEnabled: () => boolean;
	// The embedding service maps authenticated credentials to current, scoped operator authority.
	authorizeOperator: (
		credential: unknown,
		owner: Readonly<Owner>,
	) => string | undefined;
};
type Grant = {
	id: string;
	snapshot: string;
	digest: string;
	expires: number;
	exchanged: number | null;
};

export function localPrivateShare(
	db: DatabaseSync,
	owner: Owner,
	policy: LocalPolicy,
	wallClock = Date.now,
) {
	if (policy.environment !== "local-fixture")
		throw Error("Sharing adapter unavailable");
	let retired = false;
	let highWater = 0;
	function clock() {
		const now = wallClock();
		if (!Number.isSafeInteger(now) || now <= 0)
			throw Error("Sharing clock unavailable");
		highWater = Math.max(highWater, now);
		return highWater;
	}

	const scope = Object.freeze({
		tenantId: owner.tenantId,
		projectId: owner.projectId,
		propertyId: owner.propertyId,
	});
	const keys = [scope.tenantId, scope.projectId, scope.propertyId] as const;
	const report = reports(db, scope, clock);
	// Only this in-memory instance can consume its credentials. Restore requires a fresh instance.
	const epoch = secret();
	db.exec(`CREATE TABLE IF NOT EXISTS i07_grant(
 tenant TEXT NOT NULL, project TEXT NOT NULL, property TEXT NOT NULL, id TEXT NOT NULL,
 snapshot TEXT NOT NULL, digest TEXT NOT NULL, epoch TEXT NOT NULL, token TEXT NOT NULL UNIQUE,
 expires INTEGER NOT NULL, exchanged INTEGER, revoked INTEGER,
 PRIMARY KEY(tenant,project,property,id)
 ) STRICT;
 CREATE TABLE IF NOT EXISTS i07_session(
 token TEXT PRIMARY KEY, tenant TEXT NOT NULL, project TEXT NOT NULL, property TEXT NOT NULL,
 grant_id TEXT NOT NULL, expires INTEGER NOT NULL,
 FOREIGN KEY(tenant,project,property,grant_id) REFERENCES i07_grant(tenant,project,property,id) ON DELETE CASCADE
 ) STRICT;
 CREATE TABLE IF NOT EXISTS i07_event(
 tenant TEXT NOT NULL, project TEXT NOT NULL, property TEXT NOT NULL, request TEXT PRIMARY KEY,
 grant_id TEXT NOT NULL, event TEXT NOT NULL, actor TEXT NOT NULL, at INTEGER NOT NULL
 ) STRICT;
 CREATE INDEX IF NOT EXISTS i07_session_grant ON i07_session(tenant,project,property,grant_id);`);
	function sweep() {
		const now = clock();
		const sessions = db
			.prepare(
				"DELETE FROM i07_session WHERE tenant=? AND project=? AND property=? AND expires<=?",
			)
			.run(...keys, now);
		const grants = db
			.prepare(
				"DELETE FROM i07_grant WHERE tenant=? AND project=? AND property=? AND expires<=?",
			)
			.run(...keys, now);
		db.prepare(
			"DELETE FROM i07_event WHERE tenant=? AND project=? AND property=? AND at<=?",
		).run(...keys, now - 7 * day);
		return {
			sessions: Number(sessions.changes),
			grants: Number(grants.changes),
		};
	}
	function purgeExpired() {
		db.exec("BEGIN IMMEDIATE");
		try {
			const now = clock();
			const delivery = sweep();
			const expiredReports = `SELECT id FROM i05_report WHERE tenant=? AND project=? AND property=?
             AND CASE WHEN json_valid(body) THEN json_extract(body,'$.content.expiresAt') END <= ?`;
			db.prepare(
				`DELETE FROM i05_revocation WHERE tenant=? AND project=? AND property=? AND id IN (${expiredReports})`,
			).run(...keys, ...keys, now);
			const snapshots = db
				.prepare(
					`DELETE FROM i05_report WHERE tenant=? AND project=? AND property=? AND id IN (${expiredReports})`,
				)
				.run(...keys, ...keys, now);
			const artifacts = db
				.prepare(`DELETE FROM i04_artifact WHERE tenant=? AND project=? AND property=? AND attempt IN (
                SELECT id FROM i04_attempt WHERE tenant=? AND project=? AND property=? AND finished<=?
            )`)
				.run(...keys, ...keys, now - evidenceRetentionMs);
			db.exec("COMMIT");
			return {
				...delivery,
				snapshots: Number(snapshots.changes),
				artifacts: Number(artifacts.changes),
			};
		} catch (error) {
			db.exec("ROLLBACK");
			throw error;
		}
	}

	function requireOperator(credential: unknown) {
		const actor = policy.authorizeOperator(credential, scope);
		if (retired || !actor || !/^local-operator-\d{1,10}$/.test(actor))
			throw Error("Sharing unavailable");
		return actor;
	}
	function requireEnabled() {
		if (retired || policy.sharingEnabled() !== true || retired)
			throw Error("Sharing unavailable");
	}
	function record(
		grantId: string,
		event: "issued" | "exchanged" | "revoked",
		actor: string,
		now: number,
	) {
		db.prepare("INSERT INTO i07_event VALUES(?,?,?,?,?,?,?,?)").run(
			...keys,
			randomUUID(),
			grantId,
			event,
			actor,
			now,
		);
	}
	function current<T>(grant: Grant, use: (snapshot: ApprovedReport) => T) {
		return report.withApproved(grant.snapshot, false, (snapshot) => {
			requireEnabled();
			if (
				snapshot.contentDigest !== grant.digest ||
				snapshot.content.outcome !== "verified" ||
				snapshot.content.sourceEvidence.length === 0 ||
				clock() >= grant.expires
			)
				throw Error("Sharing unavailable");
			return use(snapshot);
		});
	}
	return {
		retire() {
			retired = true;
		},
		issue(
			credential: unknown,
			snapshotId: string,
			approvedDigest: string,
			ttlMs = 7 * day,
		) {
			const actor = requireOperator(credential);
			requireEnabled();
			if (!Number.isSafeInteger(ttlMs) || ttlMs <= 0 || ttlMs > 14 * day)
				throw Error("Invalid grant expiry");
			sweep();
			return report.withApproved(snapshotId, false, (snapshot) => {
				requireEnabled();
				const now = clock();
				if (
					snapshot.contentDigest !== approvedDigest ||
					snapshot.content.outcome !== "verified" ||
					!snapshot.content.sourceEvidence.length
				)
					throw Error("Sharing unavailable");
				const expires = Math.min(now + ttlMs, snapshot.content.expiresAt);
				if (expires <= now) throw Error("Sharing unavailable");
				const active = db
					.prepare(
						"SELECT count(*) AS total FROM i07_grant WHERE tenant=? AND project=? AND property=? AND epoch=? AND revoked IS NULL",
					)
					.get(...keys, epoch);
				if (Number(active?.total) >= 32)
					throw Error("Fixture grants exhausted");
				const id = randomUUID();
				const token = secret();
				db.prepare(`INSERT INTO i07_grant(tenant,project,property,id,snapshot,digest,epoch,token,expires)
      VALUES(?,?,?,?,?,?,?,?,?)`).run(
					...keys,
					id,
					snapshotId,
					approvedDigest,
					epoch,
					hash(token),
					expires,
				);
				record(id, "issued", actor, now);
				return { id, token, expires };
			});
		},
		exchange(token: string) {
			try {
				requireEnabled();
				if (!validSecret(token)) return unavailable();
				const grant = db
					.prepare(`SELECT id,snapshot,digest,expires,exchanged FROM i07_grant
      WHERE tenant=? AND project=? AND property=? AND epoch=? AND token=? AND revoked IS NULL`)
					.get(...keys, epoch, hash(token)) as Grant | undefined;
				if (!grant || grant.exchanged !== null) return unavailable();
				sweep();
				return current(grant, () => {
					const now = clock();
					const expires = Math.min(grant.expires, now + sessionMs);
					if (expires - now < 1000) throw Error("Sharing unavailable");
					const changed = db
						.prepare(`UPDATE i07_grant SET exchanged=? WHERE tenant=? AND project=? AND property=?
       AND id=? AND epoch=? AND exchanged IS NULL AND revoked IS NULL AND expires>?`)
						.run(now, ...keys, grant.id, epoch, now);
					if (!changed.changes) throw Error("Sharing unavailable");
					const session = secret();
					db.prepare("INSERT INTO i07_session VALUES(?,?,?,?,?,?)").run(
						hash(session),
						...keys,
						grant.id,
						expires,
					);
					record(grant.id, "exchanged", "fixture-bearer", now);
					return new Response(null, {
						status: 303,
						headers: {
							...headers,
							Location: `/share/snapshots/${grant.snapshot}`,
							"Set-Cookie": `av_private_fixture=${session}; Path=/share; HttpOnly; Secure; SameSite=Strict; Max-Age=${Math.floor((expires - now) / 1000)}`,
						},
					});
				});
			} catch {
				return unavailable();
			}
		},
		view(session: string, snapshotId: string) {
			try {
				requireEnabled();
				if (!validSecret(session)) return unavailable();
				requireId(snapshotId);
				const grant = db
					.prepare(`SELECT g.id,g.snapshot,g.digest,min(g.expires,s.expires) AS expires,g.exchanged
      FROM i07_session s JOIN i07_grant g ON (g.tenant,g.project,g.property,g.id)=(s.tenant,s.project,s.property,s.grant_id)
      WHERE s.tenant=? AND s.project=? AND s.property=? AND s.token=? AND g.epoch=? AND g.snapshot=? AND g.revoked IS NULL`)
					.get(...keys, hash(session), epoch, snapshotId) as Grant | undefined;
				if (!grant) return unavailable();
				sweep();
				return current(grant, (snapshot) => {
					if (
						!db
							.prepare(`SELECT 1 FROM i07_session s JOIN i07_grant g
       ON (g.tenant,g.project,g.property,g.id)=(s.tenant,s.project,s.property,s.grant_id)
       WHERE s.token=? AND s.tenant=? AND s.project=? AND s.property=? AND g.epoch=?
       AND g.id=? AND g.revoked IS NULL AND min(g.expires,s.expires)>?`)
							.get(hash(session), ...keys, epoch, grant.id, clock())
					)
						throw Error("Sharing unavailable");
					return new Response(renderReport(snapshot, "html"), {
						headers: { ...headers, "Content-Type": "text/html; charset=utf-8" },
					});
				});
			} catch {
				return unavailable();
			}
		},
		revoke(credential: unknown, grantId: string) {
			const actor = requireOperator(credential);
			requireId(grantId);
			const now = clock();
			db.exec("BEGIN IMMEDIATE");
			try {
				const changed = db
					.prepare(`UPDATE i07_grant SET revoked=? WHERE tenant=? AND project=? AND property=?
      AND id=? AND revoked IS NULL`)
					.run(now, ...keys, grantId);
				if (changed.changes) {
					db.prepare(
						"DELETE FROM i07_session WHERE tenant=? AND project=? AND property=? AND grant_id=?",
					).run(...keys, grantId);
					record(grantId, "revoked", actor, now);
				}
				db.exec("COMMIT");
				return !!changed.changes;
			} catch (error) {
				db.exec("ROLLBACK");
				throw error;
			}
		},
		purgeExpired(credential: unknown) {
			requireOperator(credential);
			return purgeExpired();
		},
	};
}
