import { readFileSync } from "node:fs";
import { parseEnv } from "node:util";
import { expect, test, vi } from "vitest";
import { config } from "../../packages/config/local.js";
import { verify } from "../../packages/domain/verify.js";

const env = parseEnv(readFileSync(".env.example", "utf8"));
const seed = JSON.parse(readFileSync("db/seeds/fixture.json", "utf8"));
test("AV-N07 only declared settings reach the app", () => {
	expect(config({ ...env, EXTRA: "canary" })).toEqual(env);
});
test.each(Object.keys(env))("reject missing or changed %s", (key) => {
	for (const value of [undefined, "canary", "1", "true"]) {
		expect(() => config({ ...env, [key]: value })).toThrow(
			/^Invalid fixture configuration$/,
		);
	}
});
test.each([
	{ scope: undefined },
	{ scope: "paid" },
	{ target: "external" },
	{ tenantId: "invalid" },
	...[
		{ version: "v2" },
		{ execution: true },
		{ requestedRuns: 1 },
		{ plan: "paid" },
		{ price: 1 },
	].map((change) => ({ catalog: { ...seed.catalog, ...change } })),
])("AV-N12 reject incompatible seed %# before storage", async (change) => {
	const adapter = { initialize: vi.fn(), contains: vi.fn() };
	await expect(verify(adapter, { ...seed, ...change })).rejects.toThrow();
	expect(adapter.initialize).not.toHaveBeenCalled();
});
