import { randomUUID } from "node:crypto";
import { expect, test } from "vitest";
import { operatorState } from "../../apps/operator/state.js";
import { fixtureOwner } from "../../apps/runner/state.js";
import { memory } from "../../packages/persistence/sqlite.js";

test("same boot, unknown boot and legacy attempts remain interlocked", () => {
	using db = memory();
	const owner = fixtureOwner();
	const boot = randomUUID();
	const job = randomUUID();
	operatorState(db, owner, boot).start(job, null, () => {});
	expect(operatorState(db, owner, boot).active()).toBe(true);
	expect(operatorState(db, owner).active()).toBe(true);
	const next = operatorState(db, owner, randomUUID());
	expect(next.job(job)).toMatchObject({
		outcome: "containment-failed",
		diagnostic: "host-reboot",
		audit: null,
	});
	expect(next.start(job, null, () => {})).toBe(false);
	const legacy = randomUUID();
	operatorState(db, owner).start(legacy, null, () => {});
	expect(operatorState(db, owner, randomUUID()).active()).toBe(true);
});
