import { readFileSync } from "node:fs";
import { DatabaseSync } from "node:sqlite";
import type { FixtureStore } from "../domain/verify.js";

export function memory() {
	return new DatabaseSync(":memory:", {
		enableForeignKeyConstraints: true,
		allowExtension: false,
	});
}

export function store(db: DatabaseSync): FixtureStore {
	function contains(tenantId: string, projectId: string, propertyId: string) {
		return !!db
			.prepare(
				"SELECT 1 FROM properties JOIN tenants ON tenants.id=properties.tenant_id WHERE tenant_id=? AND project_id=? AND properties.id=? AND tenants.kind='internal'",
			)
			.get(tenantId, projectId, propertyId);
	}

	return {
		async initialize({ tenantId, projectId, propertyId }) {
			db.exec("BEGIN IMMEDIATE");
			try {
				const version = db.prepare("PRAGMA user_version").get()?.user_version;
				if (version === 0) {
					db.exec(readFileSync("db/migrations/001.sql", "utf8"));
					db.exec("PRAGMA user_version=1");
				} else if (version !== 1) throw new Error("Unsupported schema");
				const now = Date.now();
				db.prepare(
					"INSERT INTO tenants VALUES (?, 'internal','Synthetic',?) ON CONFLICT(id) DO NOTHING",
				).run(tenantId, now);
				db.prepare(
					"INSERT INTO projects VALUES (?,?,'Synthetic',?) ON CONFLICT(tenant_id,id) DO NOTHING",
				).run(tenantId, projectId, now);
				db.prepare(
					"INSERT INTO properties VALUES (?,?,?,'https://fixture.invalid',?) ON CONFLICT(tenant_id,id) DO NOTHING",
				).run(tenantId, projectId, propertyId, now);
				if (
					db.prepare("PRAGMA integrity_check").get()?.integrity_check !==
						"ok" ||
					db.prepare("PRAGMA foreign_key_check").get()
				)
					throw new Error("Integrity failure");
				if (!contains(tenantId, projectId, propertyId))
					throw new Error("Fixture mismatch");
				db.exec("COMMIT");
			} catch (error) {
				db.exec("ROLLBACK");
				throw error;
			}
		},
		async contains({ tenantId, projectId, propertyId }) {
			return contains(tenantId, projectId, propertyId);
		},
	};
}
