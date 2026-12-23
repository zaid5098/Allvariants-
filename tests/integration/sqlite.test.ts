import { readFileSync } from "node:fs";
import { expect, test } from "vitest";
import { fixture } from "../../packages/contracts/fixture.js";
import { verify } from "../../packages/domain/verify.js";
import { memory, store } from "../../packages/persistence/sqlite.js";

const seed = fixture.parse(
	JSON.parse(readFileSync("db/seeds/fixture.json", "utf8")),
);
test("AV-N07 migration, replay and scoped access", async () => {
	using db = memory();
	const adapter = store(db);
	await verify(adapter, seed);
	expect(db.prepare("PRAGMA user_version").get()?.user_version).toBe(1);
	const rows = db.prepare("SELECT * FROM properties").all();
	db.exec("INSERT INTO tenants VALUES ('other','client','Synthetic',1)");
	await verify(adapter, seed);
	expect(db.prepare("SELECT * FROM properties").all()).toEqual(rows);
	expect(db.prepare("SELECT count(*) AS n FROM tenants").get()?.n).toBe(2);
	await expect(adapter.contains({ ...seed, tenantId: "other" })).resolves.toBe(
		false,
	);
	await expect(adapter.contains({ ...seed, projectId: "other" })).resolves.toBe(
		false,
	);
	const insert = db.prepare(
		"INSERT INTO properties VALUES (?,?,'other','https://fixture.invalid',1)",
	);
	expect(() => insert.run("other", seed.projectId)).toThrow(/FOREIGN KEY/);
	expect(() => insert.run(seed.tenantId, "missing")).toThrow(/FOREIGN KEY/);
	expect(() => insert.run(seed.tenantId, seed.projectId)).toThrow(/UNIQUE/);
	expect(() =>
		db.exec("INSERT INTO tenants VALUES ('bad','internal','Synthetic',1)"),
	).toThrow(/UNIQUE/);
	expect(() =>
		db.exec("UPDATE properties SET origin_normalized='other'"),
	).toThrow(/CHECK/);
});
test("unsupported schema preserved", async () => {
	using db = memory();
	db.exec("PRAGMA user_version=2");
	await expect(verify(store(db), seed)).rejects.toThrow("Unsupported schema");
	expect(db.prepare("PRAGMA user_version").get()?.user_version).toBe(2);
});
test("failed migration leaves no partial tables", async () => {
	using db = memory();
	db.exec("CREATE TABLE projects(id TEXT)");
	await expect(verify(store(db), seed)).rejects.toThrow(/already exists/);
	expect(
		db.prepare("SELECT name FROM sqlite_master WHERE name='tenants'").get(),
	).toBeUndefined();
	expect(db.prepare("PRAGMA user_version").get()?.user_version).toBe(0);
});

test("fixture mismatch rolls back seed writes", async () => {
	using db = memory();
	const adapter = store(db);
	await verify(adapter, seed);
	db.exec("UPDATE tenants SET kind='client'");
	await expect(
		verify(adapter, {
			...seed,
			projectId: "09a9f827-10eb-4aa8-b4db-b7b86ce47730",
			propertyId: "1f7b6efa-9123-4e1d-a77b-2f0cab220b87",
		}),
	).rejects.toThrow("Fixture mismatch");
	expect(db.prepare("SELECT count(*) AS n FROM projects").get()?.n).toBe(1);
	expect(db.prepare("SELECT count(*) AS n FROM properties").get()?.n).toBe(1);
});
