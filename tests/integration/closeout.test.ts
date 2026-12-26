import { randomUUID } from "node:crypto";
import { once } from "node:events";
import { readFileSync } from "node:fs";
import { expect, test } from "vitest";
import { workspace } from "../../apps/operator/workspace.js";
import type { runFixture } from "../../apps/runner/run.js";
import { fixtureOwner } from "../../apps/runner/state.js";
import type { FixtureEvidence } from "../../packages/contracts/evidence.js";
import { evidenceStore } from "../../packages/persistence/evidence.js";
import { memory } from "../../packages/persistence/sqlite.js";
import { capture } from "../fixtures/evidence.js";

const env = Object.fromEntries(
	readFileSync("db/seeds/runner.env", "utf8")
		.trim()
		.split("\n")
		.map((line) => line.split("=")),
);
const owner = fixtureOwner();
const day = 86400000;
const actor = "local-operator-1000";
const target = "/missing";

test.each([
	"closeout",
	"source-revocation",
	"pilot-expiry",
	"operator-cancellation",
] as const)(
	"pilot retest preserves verified lineage through %s",
	async (scenario) => {
		using operator = memory();
		using evidence = memory();
		using usage = memory();
		const db = { operator, evidence, usage };
		const original = structuredClone(capture);
		const fixed: FixtureEvidence = structuredClone(capture);
		fixed.responses["/missing"] = 200;
		fixed.responses["/missing-image"] = 200;
		fixed.observation.routes[1] = [200, "/missing", false, false];
		fixed.observation.images[1] = "loaded";
		let next: "ordinary" | "timeout" | "incompatible" = "ordinary";
		let captures = 0;
		let inRetest = false;
		const runner: typeof runFixture = async (
			_config,
			{ id = randomUUID(), repeat },
			signal,
			context,
		) => {
			captures++;
			const store = evidenceStore(evidence, owner);
			const audit = store.begin(
				id,
				repeat,
				context?.pilotPhase === "corroborate" ? "corroborate" : true,
			);
			if (scenario !== "closeout" && context?.pilotPhase === "fixed") {
				inRetest = true;
				if (!signal.aborted) await once(signal, "abort");
			}
			const sample = structuredClone(
				context?.pilotPhase === "fixed" ? fixed : original,
			);
			if (next === "incompatible") sample.image = "e".repeat(64);
			const finish = (allowed: boolean) => {
				const result = !allowed
					? "cancelled"
					: next === "timeout"
						? "timeout"
						: "verified";
				store.finish(audit, id, result, sample);
				return result;
			};
			if (!context?.settlePilot) throw Error("Pilot settlement required");
			return {
				result: context.settlePilot(finish),
				audit,
				attempt: id,
				elapsedMs: 0,
				diagnostic: undefined,
				pendingEvidence: undefined,
			};
		};
		let now = Date.now();
		const viewer = Symbol();
		const id = randomUUID();
		const service = workspace(db, owner, env, actor, runner, {
			clock: () => now,
			viewerAllowed: (key) => key === viewer,
			credentialPresent: () => true,
		});
		const run = async (action: string, fields = {}, expected = "verified") => {
			const key = randomUUID();
			const input = { id, key, action, ...fields };
			service.action(input);
			expect(service.action(input)).toMatchObject({ id: key });
			await expect
				.poll(
					() => service.summary().jobs.find((job) => job.id === key)?.outcome,
				)
				.toBe(expected);
			return key;
		};
		const call = (action: string, fields = {}) =>
			service.action({ id, action, ...fields });
		try {
			call("pilot-quote", {
				quote: "fixture-i10-quote",
				agreement: "fixture-i10-agreement",
				expires: now + day,
				totalCents: 100,
			});
			call("pilot-invoice", { invoice: "fixture-i10-invoice", due: now + day });
			call("pilot-payment", {
				invoice: "fixture-i10-invoice",
				receipt: "fixture-i10-receipt",
				cents: 100,
			});
			call("pilot-authorize", {
				authorization: "fixture-i10-scope",
				expires: now + 8 * day,
				recipe: "fixture-navigation-and-image-v1",
				secretRef: "fixture-i10-credential",
			});
			call("pilot-activate");
			const audit = await run("pilot-run");
			expect(() =>
				service.action({ action: "run", repeat: audit, key: randomUUID() }),
			).toThrow();
			expect(() =>
				evidenceStore(evidence, owner).begin(randomUUID(), audit),
			).toThrow();
			await run("pilot-corroborate");
			service.action({
				action: "review",
				audit,
				revision: 2,
				target,
				sequence: 0,
				decision: "confirm",
				reason: "fixture-expectation-checked",
			});
			const { digest } = service.action({
				action: "draft",
				audit,
				exports: true,
			}) as { digest: string };
			const { id: report } = service.action({
				action: "approve",
				audit,
				exports: true,
				digest,
				revision: 2,
			}) as { id: string };
			const fields = { report, digest, target };
			if (scenario !== "closeout") {
				const key = randomUUID();
				call("pilot-retest", { ...fields, key, build: "fixed" });
				await expect.poll(() => inRetest).toBe(true);
				if (scenario === "source-revocation")
					service.action({ action: "revoke", report });
				else if (scenario === "pilot-expiry") now += 7 * day;
				else service.action({ action: "cancel", job: key });
				await expect
					.poll(
						() => service.summary().jobs.find((job) => job.id === key)?.outcome,
					)
					.toBe("cancelled");
				expect(evidenceStore(evidence, owner).read(key).artifacts).toEqual([
					null,
				]);
				if (scenario === "operator-cancellation") {
					expect(call("pilot-close-draft", { report })).toMatchObject({
						content: {
							issues: [
								{
									status: "inconclusive",
									retests: [{ result: "inconclusive", evidence: null }],
								},
							],
						},
					});
					return;
				}
				expect(() =>
					call("pilot-retest", {
						...fields,
						key: randomUUID(),
						build: "fixed",
					}),
				).toThrow();
				expect(() => service.pilotReport(viewer, id, report)).toThrow();
				return;
			}
			const dayNumber = Math.floor(Date.now() / day);
			usage
				.prepare("INSERT INTO fixture_usage VALUES (?,?,?,?,?)")
				.run("spent-fixture", dayNumber, 3600000, 3600000, "verified");
			expect(() =>
				call("pilot-retest", { ...fields, key: randomUUID(), build: "fixed" }),
			).toThrow("Fixture execution unavailable");
			usage
				.prepare("DELETE FROM fixture_usage WHERE id=?")
				.run("spent-fixture");
			expect(() =>
				call("pilot-retest", {
					...fields,
					target: "/missing-image",
					key: randomUUID(),
					build: "fixed",
				}),
			).toThrow();
			expect(() =>
				call("pilot-retest", {
					...fields,
					digest: "a".repeat(64),
					key: randomUUID(),
					build: "fixed",
				}),
			).toThrow();
			const preClose = call("pilot-close-draft", { report }) as {
				digest: string;
			};
			const before = await run("pilot-retest", { ...fields, build: "before" });
			expect(() =>
				call("pilot-retest", { ...fields, key: before, build: "fixed" }),
			).toThrow();
			const after = await run("pilot-retest", { ...fields, build: "fixed" });
			expect(after).not.toBe(audit);
			await run("pilot-retest", { ...fields, build: "before" });
			next = "incompatible";
			await run("pilot-retest", { ...fields, build: "fixed" });
			next = "timeout";
			await run("pilot-retest", { ...fields, build: "fixed" }, "timeout");
			expect(captures).toBe(7);
			const closing = call("pilot-close-draft", { report }) as {
				digest: string;
				content: {
					issues: {
						status: string;
						originalEvidence: string[];
						retests: {
							result: string;
							status: string;
							evidence: string | null;
						}[];
					}[];
				};
			};
			expect(
				closing.content.issues[0]?.retests.map((item) => [
					item.result,
					item.status,
				]),
			).toEqual([
				["fail", "unresolved"],
				["pass", "resolved"],
				["fail", "reopened"],
				["inconclusive", "inconclusive"],
				["inconclusive", "inconclusive"],
			]);
			expect(closing.content.issues[0]?.originalEvidence).toHaveLength(2);
			expect(closing.content.issues[0]?.retests.at(-1)?.evidence).toBeNull();
			expect(() =>
				call("pilot-close", { report, digest: preClose.digest }),
			).toThrow();
			expect(() => call("pilot-close-export", { format: "json" })).toThrow();
			expect(service.pilotReport(viewer, id, report)).toContain("returns 404");
			expect(() => service.pilotReport(Symbol(), id, report)).toThrow();
			call("pilot-close", { report, digest: closing.digest });
			expect(
				operator.prepare("SELECT secret_ref FROM i09_pilot WHERE id=?").get(id)
					?.secret_ref,
			).toBeNull();
			expect(() => service.pilotReport(viewer, id, report)).toThrow();
			expect(() =>
				call("pilot-retest", { ...fields, build: "fixed", key: randomUUID() }),
			).toThrow();
			const result = call("pilot-close-export", { format: "json" }) as {
				body: string;
				digest: string;
			};
			expect(JSON.parse(result.body)).toEqual(closing.content);
			expect(result.body).not.toContain("fixture-i10-credential");
			const outsider = workspace(
				db,
				{ ...owner, tenantId: randomUUID() },
				env,
				actor,
				runner,
			);
			try {
				expect(() =>
					outsider.action({ action: "pilot-close-export", id, format: "json" }),
				).toThrow();
			} finally {
				await outsider.stop();
			}
			service.action({ action: "revoke", report });
			expect(() =>
				call("pilot-close-export", { format: "markdown" }),
			).toThrow();
			now += 8 * day;
			expect(() =>
				call("pilot-retest", { ...fields, build: "fixed", key: randomUUID() }),
			).toThrow();
		} finally {
			await service.stop();
		}
	},
);
