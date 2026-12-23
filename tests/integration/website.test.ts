import { readFileSync } from "node:fs";
import { expect, test } from "vitest";
import { websiteReport } from "../../apps/runner/qemu.js";
import { inspect } from "../../packages/checks/website.js";
import { observation } from "../../packages/contracts/observation.js";
import { fixtureScope } from "../../packages/contracts/scope.js";
import { importProspects } from "../../packages/domain/prospect.js";

const data = observation.parse({
	routes: [
		[200, "/healthy", false, false],
		[404, "/missing", false, false],
		[200, "/landing", true, false],
		[403, "/challenge", false, true],
		["timeout"],
	],
	images: ["loaded", "error"],
	layout: [
		["clear", "covered", "hidden"],
		["clear", "covered", "hidden"],
	],
	excluded: true,
	actionSkipped: true,
});
const statuses = new Map([
	["/healthy", 200],
	["/missing", 404],
	["/expected", 302],
	["/landing", 200],
	["/challenge", 403],
	["/image", 200],
	["/missing-image", 404],
]);

test("healthy, seeded defect, expected redirect, challenge and timeout have distinct outcomes", () => {
	const result = inspect(data, statuses);
	expect(result.map.pages.map((row) => [row.state, row.reason])).toEqual([
		["pass", "loaded"],
		["candidate", "missing-page"],
		["pass", "expected-redirect"],
		["blocked", "challenge"],
		["inconclusive", "timeout"],
	]);
	expect(result.assets.map((row) => row.state)).toEqual(["pass", "candidate"]);
	expect(result.layout.map((row) => row.state)).toEqual([
		"pass",
		"candidate",
		"not-applicable",
	]);
	expect(result.map.skipped.map((edge) => edge.reason)).toEqual([
		"policy-denied",
		"action-denied",
	]);
	expect(result.confirmed).toBe(0);
});
test("ambiguity, transport and uncorroborated missing assets are inconclusive", () => {
	const changed = structuredClone(data);
	changed.routes[1] = ["transport"];
	changed.layout[1][1] = "clear";
	const result = inspect(changed, new Map());
	expect(result.map.pages[1]).toMatchObject({
		state: "inconclusive",
		reason: "transport",
	});
	expect(result.assets[1]?.state).toBe("inconclusive");
	expect(result.layout[1]?.state).toBe("inconclusive");
});
test("result must include fresh bounded observations and per-request evidence", () => {
	const records = [
		"LIVE GATE PASS",
		"GET 8080 /gate",
		...Array.from(statuses, ([path, code]) => [
			`GET 8080 ${path}`,
			`SERVED ${path} ${code}`,
		]).flat(),
		"GET 8080 /slow",
		"GET 8080 /complete",
		`WEBSITE ${JSON.stringify(data)}`,
		"FIXTURE PASS",
	];
	expect(websiteReport(records.join("\n"))?.assets[1]?.state).toBe("candidate");
	for (const record of records)
		expect(
			websiteReport(records.filter((line) => line !== record).join("\n")),
		).toBeUndefined();
	expect(
		websiteReport(
			[...records.slice(0, -1), records.at(-2), "FIXTURE PASS"].join("\n"),
		),
	).toBeUndefined();
});
test("manual dedup retains unknowns, provenance and reversible source grouping independently of fit", () => {
	const rows = JSON.parse(readFileSync("db/seeds/prospects.json", "utf8"));
	const result = importProspects([...rows, rows[0]]);
	expect(result.sources).toHaveLength(2);
	expect(result.prospects).toHaveLength(1);
	expect(result.prospects[0]).toMatchObject({
		permission: "unapproved",
		property: "https://fixture.invalid/",
	});
	expect(result.prospects[0]?.observations[0]?.fit).toMatchObject({
		lower: 70,
		upper: 90,
		tier: "A",
	});
	expect(result.prospects[0]?.observations[1]?.fit.coverage).toBe(0);
	expect(
		importProspects(rows, new Set(["manual-one"])).prospects[0]?.observations,
	).toHaveLength(1);
	expect(() =>
		importProspects([...rows, { ...rows[0], company: "Different" }]),
	).toThrow("Conflicting");
	expect(() =>
		importProspects([{ ...rows[0], url: "https://other.invalid/" }]),
	).toThrow();
	expect(fixtureScope.safeParse(result.prospects[0]).success).toBe(false);
	expect(
		importProspects([
			rows[0],
			{ ...rows[1], url: "https://fixture.invalid/?tenant=b" },
		]).prospects,
	).toHaveLength(2);
});

test("website mode cannot inherit six-request authority or alter the fixture URL", () => {
	const grant = {
		id: "450d9307-eabf-4a45-87d0-935871ccf59a",
		revision: "i03-v1",
		purpose: "website-checks",
		mode: "fixture",
		profile: "offline-qemu",
		action: "GET",
		url: "http://127.0.0.1:8080/",
		issuedAt: 1,
		expiresAt: 2,
		budget: {
			requests: 13,
			bytes: 1048576,
			pages: 1,
			concurrency: 1,
			retries: 0,
			costMicroUsd: 0,
			wallMs: 1000,
		},
	};
	expect(fixtureScope.safeParse(grant).success).toBe(true);
	expect(
		fixtureScope.safeParse({
			...grant,
			budget: { ...grant.budget, requests: 6 },
		}).success,
	).toBe(false);
	expect(
		fixtureScope.safeParse({ ...grant, purpose: "isolation-check" }).success,
	).toBe(false);
	expect(
		fixtureScope.safeParse({ ...grant, url: "http://127.0.0.1:8080/purchase" })
			.success,
	).toBe(false);
});

test("unexpected visibility of an optional element does not produce a layout candidate", () => {
	const changed = structuredClone(data);
	changed.layout[0][2] = "covered";
	changed.layout[1][2] = "covered";
	expect(inspect(changed, statuses).layout[2]?.state).toBe("inconclusive");
});
