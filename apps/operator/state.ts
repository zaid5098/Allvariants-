import type { DatabaseSync } from "node:sqlite";
import type { Fixture } from "../../packages/contracts/fixture.js";
import type { prospectRow } from "../../packages/contracts/prospect.js";
import { importProspects } from "../../packages/domain/prospect.js";
import { requireId } from "../../packages/persistence/evidence.js";

type Job = {
	id: string;
	repeat: string | null;
	audit: string | null;
	started: number;
	finished: number | null;
	cancelled: number | null;
	outcome: string | null;
	diagnostic: string | null;
};

export function operatorState(
	db: DatabaseSync,
	owner: Fixture,
	bootId?: string,
) {
	const scope = JSON.stringify([
		owner.tenantId,
		owner.projectId,
		owner.propertyId,
	]);
	db.exec(`PRAGMA busy_timeout=2000;
 CREATE TABLE IF NOT EXISTS i06_prospects(scope TEXT PRIMARY KEY, body TEXT NOT NULL) STRICT;
 CREATE TABLE IF NOT EXISTS i06_job(
  scope TEXT NOT NULL, id TEXT NOT NULL, repeat TEXT, audit TEXT, started INTEGER NOT NULL,
  finished INTEGER, cancelled INTEGER, outcome TEXT, diagnostic TEXT, PRIMARY KEY(scope,id)
 ) STRICT;
 CREATE UNIQUE INDEX IF NOT EXISTS i06_one_active ON i06_job ((1)) WHERE finished IS NULL;
 CREATE INDEX IF NOT EXISTS i06_job_audit ON i06_job (scope,audit);
 CREATE TABLE IF NOT EXISTS i06_export (
   scope TEXT NOT NULL, report TEXT NOT NULL, format TEXT NOT NULL CHECK(format IN ('json','markdown')),
   actor TEXT NOT NULL, issued INTEGER NOT NULL
 ) STRICT;`);
	function transaction<T>(action: () => T) {
		db.exec("BEGIN IMMEDIATE");
		try {
			const result = action();
			db.exec("COMMIT");
			return result;
		} catch (error) {
			db.exec("ROLLBACK");
			throw error;
		}
	}
	transaction(() => {
		if (
			!db
				.prepare("PRAGMA table_info(i06_job)")
				.all()
				.some((column) => column.name === "boot")
		)
			db.exec("ALTER TABLE i06_job ADD COLUMN boot TEXT");
		if (bootId)
			db.prepare(`UPDATE i06_job SET finished=?, outcome='containment-failed', diagnostic='host-reboot'
            WHERE scope=? AND finished IS NULL AND boot IS NOT NULL AND boot <> ?`).run(
				Date.now(),
				scope,
				bootId,
			);
	});

	function catalog() {
		const row = db
			.prepare("SELECT body FROM i06_prospects WHERE scope=?")
			.get(scope);
		return row
			? (JSON.parse(String(row.body)) as {
					sources: ReturnType<typeof prospectRow.parse>[];
					withdrawn: string[];
				})
			: { sources: [], withdrawn: [] };
	}
	function save(input: ReturnType<typeof catalog>) {
		const result = importProspects(input.sources, new Set(input.withdrawn));
		db.prepare(
			"INSERT INTO i06_prospects VALUES(?,?) ON CONFLICT(scope) DO UPDATE SET body=excluded.body",
		).run(
			scope,
			JSON.stringify({ sources: input.sources, withdrawn: result.withdrawn }),
		);
		return result;
	}
	function job(id: string) {
		requireId(id);
		return db
			.prepare(
				"SELECT id,repeat,audit,started,finished,cancelled,outcome,diagnostic FROM i06_job WHERE scope=? AND id=?",
			)
			.get(scope, id) as Job | undefined;
	}
	const active = () =>
		!!db.prepare("SELECT 1 FROM i06_job WHERE finished IS NULL").get();

	return {
		prospects() {
			const saved = catalog();
			return saved.sources.length
				? importProspects(saved.sources, new Set(saved.withdrawn))
				: { ...saved, prospects: [] };
		},
		import(input: unknown) {
			const batch = importProspects(input);
			return transaction(() => {
				const saved = catalog();
				const existing = new Map(
					saved.sources.map((row) => [row.source.id, row]),
				);
				for (const { canonicalUrl: _canonical, ...row } of batch.sources) {
					const prior = existing.get(row.source.id);
					if (prior) importProspects([prior, row]);
					else existing.set(row.source.id, row);
				}
				return save({ ...saved, sources: [...existing.values()] });
			});
		},
		withdraw(id: string) {
			return transaction(() => {
				const saved = catalog();
				return save({ ...saved, withdrawn: [...saved.withdrawn, id] });
			});
		},
		exported(report: string, format: "json" | "markdown", actor: string) {
			db.prepare("INSERT INTO i06_export VALUES(?,?,?,?,?)").run(
				scope,
				report,
				format,
				actor,
				Date.now(),
			);
		},
		job,
		active,
		transaction,
		jobs() {
			return db
				.prepare(`SELECT id,repeat,audit,started,finished,cancelled,outcome,diagnostic FROM i06_job WHERE scope=?
     ORDER BY started DESC,id DESC LIMIT 50`)
				.all(scope) as Job[];
		},
		ownsAudit(audit: string) {
			requireId(audit);
			return !!db
				.prepare(
					"SELECT 1 FROM i06_job WHERE scope=? AND audit=? AND outcome='verified'",
				)
				.get(scope, audit);
		},
		start(id: string, repeat: string | null, check: () => void) {
			return transaction(() => {
				const existing = job(id);
				if (existing) {
					if (existing.repeat !== repeat) throw Error("Job key conflict");
					return false;
				}
				if (active()) throw Error("Fixture queue is busy");
				check();
				db.prepare(
					"INSERT INTO i06_job(scope,id,repeat,started,boot) VALUES(?,?,?,?,?)",
				).run(scope, id, repeat, Date.now(), bootId ?? null);
				return true;
			});
		},
		cancel(id: string) {
			requireId(id);
			db.prepare(
				"UPDATE i06_job SET cancelled=? WHERE scope=? AND id=? AND finished IS NULL AND cancelled IS NULL",
			).run(Date.now(), scope, id);
			return job(id);
		},
		finish(
			id: string,
			audit: string | undefined,
			outcome: string,
			diagnostic?: string,
		) {
			db.prepare(
				"UPDATE i06_job SET finished=?,audit=?,outcome=?,diagnostic=? WHERE scope=? AND id=? AND finished IS NULL",
			).run(Date.now(), audit ?? null, outcome, diagnostic ?? null, scope, id);
		},
	};
}
