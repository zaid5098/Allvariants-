import { randomUUID } from "node:crypto";
import { readFileSync } from "node:fs";
import { expect, test } from "vitest";
import { acquisition } from "../../apps/operator/acquisition.js";
import { operatorState } from "../../apps/operator/state.js";
import { fixtureOwner } from "../../apps/runner/state.js";
import { evidenceStore } from "../../packages/persistence/evidence.js";
import { reports } from "../../packages/persistence/report.js";
import { memory } from "../../packages/persistence/sqlite.js";
import { capture } from "../fixtures/evidence.js";

const actor = "local-operator-1000";
const rows = JSON.parse(readFileSync("db/seeds/prospects.json", "utf8"));

test("acquisition rehearsal uses confirmed scoped evidence and immediate private grant revocation", async () => {
	using operator = memory();
	using evidence = memory();
	const owner = fixtureOwner();
	const state = operatorState(operator, owner);
	const store = evidenceStore(evidence, owner);
	const report = reports(evidence, owner);
	const workflow = acquisition(operator, evidence, owner, state, actor);
	const audit = randomUUID();
	state.start(audit, null, () => {});
	store.begin(audit);
	store.finish(audit, audit, "verified", capture);
	state.finish(audit, audit, "verified");
	function approve() {
		const { draft, digest } = report.draft(audit, false);
		return report.approve(
			randomUUID(),
			audit,
			draft.revision,
			digest,
			false,
			actor,
		);
	}
	const unconfirmed = approve();
	const key = randomUUID();
	expect(() =>
		workflow.action({ action: "acquisition-open", key, source: "manual-one" }),
	).toThrow();
	state.import(rows);
	const open = { action: "acquisition-open", key, source: "manual-one" };
	expect(workflow.action(open)).toEqual({ id: key });
	expect(workflow.action({ ...open, key: randomUUID() })).toEqual({ id: key });
	expect(() => workflow.action({ ...open, source: "manual-two" })).toThrow();
	expect(() =>
		workflow.action({
			action: "acquisition-prepare",
			key,
			report: randomUUID(),
			tenant: owner.tenantId,
		}),
	).toThrow();
	const abstain = randomUUID();
	workflow.action({
		action: "acquisition-open",
		key: abstain,
		source: "manual-two",
	});
	expect(
		workflow.action({
			action: "acquisition-prepare",
			key: abstain,
			report: unconfirmed.id,
		}),
	).toEqual({ status: "abstained" });
	expect(
		workflow.summary().cases.find((item) => item.id === abstain)?.draft,
	).toBeNull();
	expect(() => workflow.preview(abstain)).toThrow();
	const repeat = randomUUID();
	store.begin(repeat, audit);
	store.finish(audit, repeat, "verified", capture);
	store.review(
		audit,
		2,
		"/missing",
		0,
		"confirm",
		actor,
		"fixture-expectation-checked",
	);
	const approved = approve();
	expect(
		workflow.action({
			action: "acquisition-prepare",
			key,
			report: approved.id,
		}),
	).toEqual({ status: "draft" });
	expect(() =>
		workflow.action({ action: "acquisition-rehearse", key }),
	).toThrow();
	const preview = workflow.preview(key);
	expect(preview.headers.get("set-cookie")).toBeNull();
	expect(preview.headers.get("cache-control")).toBe("private, no-store");
	expect(await preview.text()).toContain(approved.contentDigest);
	expect(
		evidence.prepare("SELECT count(*) AS n FROM i07_session").get()?.n,
	).toBe(0);
	expect(
		evidence.prepare("SELECT event FROM i07_event ORDER BY rowid").all(),
	).toEqual([
		{ event: "issued" },
		{ event: "exchanged" },
		{ event: "revoked" },
	]);
	expect(workflow.action({ action: "acquisition-rehearse", key })).toEqual({
		ok: true,
	});
	expect(workflow.action({ action: "acquisition-rehearse", key })).toEqual({
		ok: true,
	});
	expect(
		workflow.summary().history.filter((item) => item.event === "rehearsed"),
	).toHaveLength(1);
	const different = { ...owner, projectId: randomUUID() };
	const outsider = acquisition(
		operator,
		evidence,
		different,
		operatorState(operator, different),
		actor,
	);
	expect(() => outsider.preview(key)).toThrow();
	expect(outsider.summary().cases).toEqual([]);
	const version = operator
		.prepare(
			"SELECT message_version AS version FROM i08_event WHERE case_id=? AND event='draft'",
		)
		.get(key);
	const updateVersion = operator.prepare(
		"UPDATE i08_event SET message_version=? WHERE case_id=? AND event='draft'",
	);
	updateVersion.run("unsupported-version", key);
	expect(
		workflow.summary().cases.find((item) => item.id === key)?.draft,
	).toBeNull();
	expect(() => workflow.preview(key)).toThrow();
	expect(() =>
		workflow.action({ action: "acquisition-rehearse", key }),
	).toThrow();
	updateVersion.run(String(version?.version), key);
	expect(
		workflow.summary().cases.find((item) => item.id === key)?.available,
	).toBe(true);

	state.withdraw("manual-one");
	expect(() => workflow.preview(key)).toThrow();
	expect(
		workflow.summary().cases.find((item) => item.id === key)?.available,
	).toBe(false);

	workflow.action({ action: "acquisition-suppress", source: "manual-two" });
	state.withdraw("manual-two");
	state.import(rows);
	const restored = acquisition(operator, evidence, owner, state, actor);
	expect(restored.summary()).toMatchObject({
		suppressed: true,
		cases: expect.arrayContaining([
			expect.objectContaining({ id: key, draft: null, available: false }),
		]),
	});
	expect(() => restored.preview(key)).toThrow();
	expect(() =>
		restored.action({ action: "acquisition-rehearse", key }),
	).toThrow();
	expect(() =>
		restored.action({
			action: "acquisition-open",
			key: randomUUID(),
			source: "manual-one",
			target: "https://external.invalid",
		}),
	).toThrow();
	expect(outsider.summary().suppressed).toBe(false);
});
