import { randomUUID } from "node:crypto";
import { once } from "node:events";
import { readFileSync } from "node:fs";
import { expect, test } from "vitest";
import { workspace } from "../../apps/operator/workspace.js";
import { fixtureOwner } from "../../apps/runner/state.js";
import { evidenceStore } from "../../packages/persistence/evidence.js";
import { memory } from "../../packages/persistence/sqlite.js";
import { capture } from "../fixtures/evidence.js";
import type { runFixture } from "../../apps/runner/run.js";

const actor = "local-operator-1000";
const day = 86400000;
const env = Object.fromEntries(
	readFileSync("db/seeds/runner.env", "utf8")
		.trim()
		.split("\n")
		.map((line) => line.split("=")),
);
const owner = fixtureOwner();

test("fixture payment, activation, authorization, quota and viewer authority are independent", async () => {
	using operator = memory();
	using evidence = memory();
	using usage = memory();
	let now = Date.now();
	const id = randomUUID();
	const viewer = Symbol();
	const key = randomUUID();
	let captures = 0;
	const worker: typeof runFixture = async (
		_,
		{ id = randomUUID(), repeat },
		_signal,
		state,
	) => {
		captures++;
		const store = evidenceStore(evidence, owner);
		const audit = store.begin(id, repeat, !!state?.settlePilot);
		store.finish(audit, id, "verified", capture);
		return {
			result: "verified",
			audit,
			attempt: id,
			elapsedMs: 0,
			diagnostic: undefined,
			pendingEvidence: undefined,
		};
	};
	const db = { operator, evidence, usage };
	const service = workspace(db, owner, env, actor, worker, {
		clock: () => now,
		credentialPresent: (scope, ref) =>
			scope.projectId === owner.projectId && ref === "fixture-secret-test",
		viewerAllowed: (credential, scope, pilot) =>
			credential === viewer &&
			scope.projectId === owner.projectId &&
			pilot === id,
	});
	const call = (action: string, fields = {}) =>
		service.action({ action, id, ...fields });
	const dispatch = { action: "pilot-run", id, key };
	const quote = {
		quote: "fixture-q-one",
		agreement: "fixture-a-one",
		expires: now + day,
		totalCents: 500,
	};
	try {
		call("pilot-quote", quote);
		call("pilot-quote", quote);
		expect(() => call("pilot-quote", { ...quote, totalCents: 100 })).toThrow();
		call("pilot-invoice", { invoice: "fixture-i-one", due: now + 1000 });
		expect(() =>
			call("pilot-invoice", { invoice: "fixture-i-replaced", due: now + 1000 }),
		).toThrow();
		expect(() =>
			call("pilot-payment", {
				invoice: "fixture-i-other",
				receipt: "fixture-p-one",
				cents: 500,
			}),
		).toThrow("Fixture invoice mismatch");
		call("pilot-payment", {
			invoice: "fixture-i-one",
			receipt: "fixture-p-one",
			cents: 200,
		});
		now += 2000;
		expect(service.summary().pilots[0]).toMatchObject({
			payment: "partial",
			overdue: true,
			state: "held",
			received: 200,
		});
		expect(() => call("pilot-activate")).toThrow();
		expect(() =>
			call("pilot-payment", {
				invoice: "fixture-i-one",
				receipt: "fixture-p-one",
				cents: 201,
			}),
		).toThrow();
		call("pilot-payment", {
			invoice: "fixture-i-one",
			receipt: "fixture-p-two",
			cents: 300,
		});
		call("pilot-payment", {
			invoice: "fixture-i-one",
			receipt: "fixture-p-two",
			cents: 300,
		});
		expect(() => service.action(dispatch)).toThrow();
		expect(() => call("pilot-activate")).toThrow();
		const auth = {
			authorization: "fixture-s-one",
			expires: now + 8 * day,
			recipe: "fixture-navigation-and-image-v1",
			secretRef: "fixture-secret-test",
		};
		expect(() =>
			call("pilot-authorize", { ...auth, secretRef: "untrusted-plaintext" }),
		).toThrow();
		expect(() =>
			call("pilot-authorize", { ...auth, recipe: "external" }),
		).toThrow();
		call("pilot-authorize", auth);
		expect(() => service.action(dispatch)).toThrow();
		call("pilot-activate");
		const end = service.summary().pilots[0]?.ends;
		now += 100;
		call("pilot-activate");
		expect(service.summary().pilots[0]?.ends).toBe(end);
		expect(service.summary().pilots[0]).toMatchObject({
			payment: "confirmed",
			state: "fixture-active",
			meter: null,
		});
		service.action(dispatch);
		expect(service.action(dispatch)).toMatchObject({ id: key });
		expect(() => service.action({ ...dispatch, key: randomUUID() })).toThrow();
		expect(() =>
			service.action({ action: "run", key, repeat: null }),
		).toThrow();
		await expect
			.poll(() => service.summary().jobs.find((j) => j.id === key)?.outcome)
			.toBe("verified");
		expect(captures).toBe(1);
		expect(service.audit(key).repeat).toBe(false);
		expect(() =>
			evidenceStore(evidence, owner).begin(randomUUID(), key),
		).toThrow("Repeat unavailable");
		expect(() =>
			service.action({ action: "run", key: randomUUID(), repeat: key }),
		).toThrow("Pilot verification cannot use a generic repeat");
		const next = service.action({
			action: "draft",
			audit: key,
			exports: false,
		}) as { digest: string };
		const snapshot = service.action({
			action: "approve",
			audit: key,
			exports: false,
			revision: 1,
			digest: next.digest,
		}) as { id: string };
		expect(service.pilotReport(viewer, id, snapshot.id)).toContain(
			"No confirmed issues in the sampled coverage",
		);
		expect(() =>
			service.pilotReport("local-operator-1000", id, snapshot.id),
		).toThrow();
		const outsider = workspace(
			db,
			{ ...owner, projectId: randomUUID() },
			env,
			actor,
			worker,
		);
		try {
			expect(outsider.summary().pilots).toEqual([]);
			expect(() => outsider.pilotReport(viewer, id, snapshot.id)).toThrow();
			expect(() => outsider.action(dispatch)).toThrow();
		} finally {
			await outsider.stop();
		}
		const beforeExpiry = now;
		now += 7 * day;
		expect(service.summary().pilots[0]?.state).toBe("expired");
		expect(() => service.pilotReport(viewer, id, snapshot.id)).toThrow();
		expect(() => service.action({ ...dispatch, key: randomUUID() })).toThrow();
		now = beforeExpiry;
		const reopened = workspace(db, owner, env, actor, worker, {
			clock: () => now,
			credentialPresent: () => true,
			viewerAllowed: () => true,
		});
		try {
			expect(reopened.summary().pilots[0]?.state).toBe("expired");
			expect(() => reopened.action({ action: "pilot-activate", id })).toThrow();
			expect(() => reopened.pilotReport(viewer, id, snapshot.id)).toThrow();
		} finally {
			await reopened.stop();
		}
	} finally {
		await service.stop();
	}
});

test("revocation stops queued and running verification and restart cannot replay it", async () => {
	using operator = memory();
	using evidence = memory();
	using usage = memory();
	const id = randomUUID();
	const key = randomUUID();
	let dispatched = 0;
	const worker: typeof runFixture = async (
		_config,
		{ id = randomUUID() },
		signal,
		state,
	) => {
		dispatched++;
		const store = evidenceStore(evidence, owner);
		const audit = store.begin(id, undefined, true);
		if (!signal.aborted) await once(signal, "abort");
		if (!state?.settlePilot) throw Error("Pilot settlement required");
		const result = state.settlePilot((authorized) => {
			const outcome = authorized ? "verified" : "cancelled";
			store.finish(audit, id, outcome, capture);
			return outcome;
		});
		return {
			result,
			audit,
			attempt: id,
			elapsedMs: 0,
			diagnostic: undefined,
			pendingEvidence: undefined,
		};
	};
	const db = { operator, evidence, usage };
	const service = workspace(db, owner, env, actor, worker);
	const call = (action: string, fields = {}) =>
		service.action({ action, id, ...fields });
	try {
		const expires = Date.now() + day;
		call("pilot-quote", {
			quote: "fixture-quote",
			agreement: "fixture-agreement",
			expires,
			totalCents: 10,
		});
		call("pilot-invoice", { invoice: "fixture-invoice", due: expires });
		call("pilot-payment", {
			invoice: "fixture-invoice",
			receipt: "fixture-receipt",
			cents: 10,
		});
		call("pilot-authorize", {
			authorization: "fixture-scope",
			expires: expires + 7 * day,
			recipe: "fixture-navigation-and-image-v1",
			secretRef: null,
		});
		call("pilot-activate");
		call("pilot-run", { key });
		await expect.poll(() => dispatched).toBe(1);
		call("pilot-revoke");
		await expect
			.poll(() => service.summary().jobs[0]?.outcome)
			.toBe("cancelled");
		expect(evidenceStore(evidence, owner).read(key).artifacts).toEqual([null]);
		const reopened = workspace(db, owner, env, actor, worker);
		try {
			expect(reopened.action({ action: "pilot-run", id, key })).toMatchObject({
				outcome: "cancelled",
			});
			expect(() =>
				reopened.action({ action: "pilot-run", id, key: randomUUID() }),
			).toThrow();
			expect(reopened.summary().pilots[0]?.state).toBe("revoked");
			expect(dispatched).toBe(1);
		} finally {
			await reopened.stop();
		}
		const queued = randomUUID();
		const queuedKey = randomUUID();
		service.action({
			action: "pilot-quote",
			id: queued,
			quote: "fixture-queued-quote",
			agreement: "fixture-queued-agreement",
			expires,
			totalCents: 10,
		});
		service.action({
			action: "pilot-invoice",
			id: queued,
			invoice: "fixture-queued-invoice",
			due: expires,
		});
		expect(() =>
			service.action({
				action: "pilot-payment",
				id: queued,
				invoice: "fixture-queued-invoice",
				receipt: "fixture-receipt",
				cents: 10,
			}),
		).toThrow();
		service.action({
			action: "pilot-payment",
			id: queued,
			invoice: "fixture-queued-invoice",
			receipt: "fixture-queued-receipt",
			cents: 10,
		});
		service.action({
			action: "pilot-authorize",
			id: queued,
			authorization: "fixture-queued-scope",
			expires: expires + 7 * day,
			recipe: "fixture-navigation-and-image-v1",
			secretRef: null,
		});
		service.action({ action: "pilot-activate", id: queued });
		service.action({ action: "pilot-run", id: queued, key: queuedKey });
		service.action({ action: "pilot-revoke", id: queued });
		await expect
			.poll(
				() =>
					service.summary().jobs.find((job) => job.id === queuedKey)?.outcome,
			)
			.toBe("cancelled");
		expect(dispatched).toBe(1);
	} finally {
		await service.stop();
	}
});
