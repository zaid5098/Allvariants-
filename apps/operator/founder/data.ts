import { randomUUID } from "node:crypto";
import type { DatabaseSync } from "node:sqlite";
import {
	attemptOutcome,
	fixtureDiagnostic,
} from "../../../packages/contracts/evidence.js";
import type { Fixture } from "../../../packages/contracts/fixture.js";
import { importProspects } from "../../../packages/domain/prospect.js";
import { readFixtureUsage } from "../../../packages/persistence/reservations.js";
import { openState } from "../../runner/state.js";

export const sections = {
	overview: "Overview",
	jobs: "Work queue",
	usage: "Usage and costs",
	system: "System and access",
} as const;
export type Section = keyof typeof sections;
type Source = "fixture-operator" | "fixture-evidence" | "fixture-usage";
type Access =
	| "granted"
	| "denied"
	| "signed-in"
	| "signed-out"
	| "unavailable"
	| "forbidden";

export function founderReadModel(
	journal: DatabaseSync,
	owner: Fixture,
	actor: string,
	source = (name: Source) => openState(name, true),
	clock = Date.now,
) {
	const keys = [owner.tenantId, owner.projectId, owner.propertyId] as const;
	const scope = JSON.stringify(keys);
	journal.exec(`PRAGMA busy_timeout=2000;
 CREATE TABLE IF NOT EXISTS p33_access(
 id TEXT PRIMARY KEY, scope TEXT NOT NULL, actor TEXT NOT NULL,
 target TEXT NOT NULL, outcome TEXT NOT NULL, at INTEGER NOT NULL
 ) STRICT;
 CREATE INDEX IF NOT EXISTS p33_scope ON p33_access(scope,at,id);`);
	function read<T>(name: Source, query: (db: DatabaseSync) => T) {
		try {
			using db = source(name);
			return query(db);
		} catch {
			return null;
		}
	}
	return {
		record(target: Section | "session", outcome: Access) {
			const id = randomUUID();
			journal
				.prepare("INSERT INTO p33_access VALUES(?,?,?,?,?,?)")
				.run(
					id,
					scope,
					outcome === "denied" ? "unauthenticated" : actor,
					target,
					outcome,
					clock(),
				);
			return id;
		},
		overview() {
			const intake = read("fixture-operator", (db) => {
				const entry = db
					.prepare("SELECT body FROM i06_prospects WHERE scope=?")
					.get(scope);
				if (!entry) return { groups: 0, sources: 0, withdrawn: 0 };
				const saved = JSON.parse(String(entry.body));
				const projection = importProspects(
					saved.sources,
					new Set<string>(saved.withdrawn),
				);
				return {
					groups: projection.prospects.length,
					sources: projection.sources.length,
					withdrawn: projection.withdrawn.length,
				};
			});
			const reports = read(
				"fixture-evidence",
				(db) =>
					db
						.prepare(`SELECT count(*) AS recorded, count(v.id) AS revoked
    FROM i05_report r LEFT JOIN i05_revocation v USING (tenant, project, property, id)
    WHERE r.tenant=? AND r.project=? AND r.property=?`)
						.get(...keys) as { recorded: number; revoked: number },
			);
			return { intake, reports };
		},
		jobs(filter: "exceptions" | "all", before: number) {
			return read("fixture-operator", (db) => {
				const rows = db
					.prepare(`SELECT rowid AS cursor,id,repeat IS NOT NULL AS repeat,started,finished,cancelled,outcome,diagnostic
    FROM i06_job WHERE scope=? AND rowid<? AND (?='all' OR finished IS NULL OR outcome IS NOT 'verified')
    ORDER BY rowid DESC LIMIT 21`)
					.all(scope, before, filter);
				const jobs = rows.slice(0, 20).map((row) => ({
					id: /^[a-f0-9-]{36}$/.test(String(row.id))
						? String(row.id)
						: "Unavailable",
					repeat: row.repeat === 1,
					started: Number(row.started),
					finished: row.finished === null ? null : Number(row.finished),
					cancelled: row.cancelled !== null,
					outcome:
						attemptOutcome.safeParse(row.outcome).data ??
						(row.finished === null
							? "Awaiting terminal result"
							: "Unknown outcome"),
					diagnostic:
						fixtureDiagnostic.safeParse(row.diagnostic).data ??
						(row.diagnostic === "host-reboot" ? "Host reboot" : null),
				}));
				return {
					jobs,
					next: rows.length > 20 ? Number(rows[19]?.cursor) : null,
				};
			});
		},
		usage() {
			return read("fixture-usage", (db) =>
				readFixtureUsage(db, clock(), 3600000),
			);
		},
		system() {
			return {
				access: journal
					.prepare(
						"SELECT id,actor,target,outcome,at FROM p33_access WHERE scope=? ORDER BY at DESC,rowid DESC LIMIT 20",
					)
					.all(scope),
				operatorReadable:
					read(
						"fixture-operator",
						(db) =>
							!!db
								.prepare("SELECT count(*) FROM i06_job WHERE scope=?")
								.get(scope),
					) === true,
			};
		},
	};
}
