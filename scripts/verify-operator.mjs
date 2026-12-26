import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import { once } from "node:events";
import { mkdtempSync, readFileSync, rmSync, symlinkSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { setTimeout as delay } from "node:timers/promises";
import { operatorServer } from "../dist/apps/operator/http.js";
import { workspace } from "../dist/apps/operator/workspace.js";
import { fixtureOwner, openState } from "../dist/apps/runner/state.js";

const acquisition =
	process.argv.length === 3 && process.argv[2] === "--acquisition";
const closeoutMode =
	process.argv.length === 3 && process.argv[2] === "--closeout";
const pilotMode =
	closeoutMode || (process.argv.length === 3 && process.argv[2] === "--pilot");
assert(process.argv.length === 2 || acquisition || pilotMode);
const root = process.cwd();
const dir = mkdtempSync(join(tmpdir(), "i06-live-"));
const start = performance.now();
using usage = openState("fixture-usage");
try {
	for (const path of ["apps", "db", "scripts"])
		symlinkSync(resolve(root, path), join(dir, path), "dir");
	process.chdir(dir);
	using operator = openState("fixture-operator");
	using evidence = openState("fixture-evidence");
	const owner = fixtureOwner();
	const viewer = Symbol("fixture viewer");
	const pilotId = randomUUID();
	const service = workspace(
		{ operator, evidence, usage },
		owner,
		process.env,
		`local-operator-${process.getuid?.()}`,
		undefined,
		{
			viewerAllowed: (credential, scope, id) =>
				credential === viewer &&
				scope.projectId === owner.projectId &&
				id === pilotId,
		},
	);
	const { server, key } = operatorServer(service);
	server.listen(0, "127.0.0.1");
	await once(server, "listening");
	const origin = `http://127.0.0.1:${server.address().port}`;
	async function call(path, body, expected = 200, cookie) {
		const response = await fetch(origin + path, {
			headers: {
				...(cookie && { cookie }),
				...(body && { origin, "content-type": "application/json" }),
			},
			...(body && { method: "POST", body: JSON.stringify(body) }),
		});
		assert.equal(response.status, expected, path);
		return response;
	}
	try {
		const cookie = (await call("/api/login", { token: key })).headers
			.get("set-cookie")
			.split(";")[0];
		const read = async (path, expected = 200) =>
			await call(path, undefined, expected, cookie);
		const post = async (body, expected = 200) =>
			(await call("/api/action", body, expected, cookie)).json();
		await call("/api/workspace", undefined, 401);
		assert.match(await (await read("/")).text(), /Acquisition workspace/);
		const rows = JSON.parse(readFileSync("db/seeds/prospects.json", "utf8"));
		const imported = await post({ action: "import", rows });
		assert.equal(imported.prospects.length, 1);
		async function run(repeat, pilot, action = "pilot-run", fields = {}) {
			const key = randomUUID();
			const submission = pilot
				? { action, id: pilot, key, ...fields }
				: { action: "run", key, repeat };
			assert.equal((await post(submission)).id, key);
			assert.equal((await post(submission)).id, key);
			const deadline = performance.now() + 730000;
			while (performance.now() < deadline) {
				const view = await (await read("/api/workspace")).json();
				const result = view.jobs.find((job) => job.id === key);
				if (result?.finished) {
					assert.equal(result.outcome, "verified", JSON.stringify(result));
					return {
						audit: result.audit,
						elapsedMs: result.finished - result.started,
					};
				}
				await delay(2000);
			}
			throw Error("Fixture job did not reach a terminal state");
		}
		if (pilotMode) {
			const expires = Date.now() + 86400000;
			const submit = (action, fields = {}, status = 200) =>
				post({ action, id: pilotId, ...fields }, status);
			await submit("pilot-quote", {
				quote: "fixture-quote-live",
				agreement: "fixture-agreement-live",
				totalCents: 100,
				expires,
			});
			await submit("pilot-invoice", {
				invoice: "fixture-invoice-live",
				due: expires,
			});
			const partial = {
				invoice: "fixture-invoice-live",
				receipt: "fixture-receipt-a",
				cents: 40,
			};
			await Promise.all([
				submit("pilot-payment", partial),
				submit("pilot-payment", partial),
			]);
			await submit(
				"pilot-payment",
				{ ...partial, invoice: "fixture-other-invoice" },
				409,
			);
			await submit("pilot-activate", {}, 409);
			await submit("pilot-payment", {
				invoice: "fixture-invoice-live",
				receipt: "fixture-receipt-b",
				cents: 60,
			});
			await submit("pilot-activate", {}, 409);
			await submit("pilot-authorize", {
				authorization: "fixture-scope-live",
				expires: expires + 7 * 86400000,
				recipe: "fixture-navigation-and-image-v1",
				secretRef: null,
			});
			await submit("pilot-activate");
			const first = await run(null, pilotId);
			await submit("pilot-run", { key: randomUUID() }, 409);
			if (closeoutMode) {
				await post(
					{ action: "run", key: randomUUID(), repeat: first.audit },
					409,
				);
				const corroboration = await run(null, pilotId, "pilot-corroborate");
				assert.equal(corroboration.audit, first.audit);
				await post({
					action: "review",
					audit: first.audit,
					target: "/missing",
					revision: 2,
					sequence: 0,
					decision: "confirm",
					reason: "fixture-expectation-checked",
				});
				const original = await post({
					action: "draft",
					audit: first.audit,
					exports: true,
				});
				assert.equal(original.draft.issues.length, 1);
				const approved = await post({
					action: "approve",
					audit: first.audit,
					revision: 2,
					digest: original.digest,
					exports: true,
				});
				const fields = {
					report: approved.id,
					digest: original.digest,
					target: "/missing",
					build: "fixed",
				};
				await submit(
					"pilot-retest",
					{ ...fields, key: randomUUID(), digest: "a".repeat(64) },
					409,
				);
				const after = await run(null, pilotId, "pilot-retest", fields);
				assert.notEqual(after.audit, first.audit);
				const closing = await submit("pilot-close-draft", {
					report: approved.id,
				});
				assert.equal(closing.content.issues[0].status, "resolved");
				assert.equal(closing.content.issues[0].retests[0].result, "pass");
				assert.equal(closing.content.issues[0].originalEvidence.length, 2);
				assert.match(
					service.pilotReport(viewer, pilotId, approved.id),
					/Fixture details link returns 404/,
				);
				await submit("pilot-close", {
					report: approved.id,
					digest: closing.digest,
				});
				assert.throws(() => service.pilotReport(viewer, pilotId, approved.id));
				await submit("pilot-retest", { ...fields, key: randomUUID() }, 409);
				const exported = await submit("pilot-close-export", { format: "json" });
				assert.equal(exported.digest, closing.digest);
				assert.deepEqual(JSON.parse(exported.body), closing.content);
				const markdown = await submit("pilot-close-export", {
					format: "markdown",
				});
				assert.equal(markdown.digest, closing.digest);
				for (const hash of [
					...closing.content.originalEvidence,
					closing.content.issues[0].retests[0].evidence,
				])
					assert(markdown.body.includes(hash));
				console.log(
					JSON.stringify({
						fixture: "I10 offline QEMU",
						first,
						corroboration,
						after,
						digest: closing.digest,
						result: closing.content.issues[0],
						budget: (await (await read("/api/workspace")).json()).budget,
					}),
				);
			} else {
				const { draft, digest } = await post({
					action: "draft",
					audit: first.audit,
					exports: false,
				});
				assert.equal(draft.issues.length, 0);
				assert(draft.coverage.passed > 0);
				assert(draft.coverage.unconfirmed > 0);
				const approved = await post({
					action: "approve",
					audit: first.audit,
					revision: 1,
					digest,
					exports: false,
				});
				assert.match(
					service.pilotReport(viewer, pilotId, approved.id),
					/No confirmed issues in the sampled coverage/,
				);
				assert.throws(() =>
					service.pilotReport(undefined, pilotId, approved.id),
				);
				await submit("pilot-effort", { key: randomUUID(), minutes: 1 });
				const view = (await (await read("/api/workspace")).json()).pilots[0];
				assert(view.meter.elapsed > 0);
				assert(view.retainedEvidenceBytes > 0);
				assert.equal(view.operatorMinutes, 1);
				await submit("pilot-revoke");
				assert.throws(() => service.pilotReport(viewer, pilotId, approved.id));
				await submit("pilot-run", { key: randomUUID() }, 409);
				console.log(
					JSON.stringify({
						fixture: "I09 offline QEMU",
						first,
						coverage: draft.coverage,
						meter: view.meter,
						evidenceBytes: view.retainedEvidenceBytes,
						fixtureOperatorMinutes: view.operatorMinutes,
						revocation: "verified",
					}),
				);
			}
		} else {
			const first = await run(null);
			const { audit } = first;
			const firstView = await (await read(`/api/audit/${audit}`)).json();
			assert(firstView.repeat);
			const target = {
				audit,
				target: "/missing",
				sequence: 0,
				decision: "confirm",
				reason: "fixture-expectation-checked",
			};
			await post({ action: "review", revision: 1, ...target }, 409);
			const repeat = await run(audit);
			const evidenceView = await (await read(`/api/audit/${audit}`)).json();
			assert.equal(evidenceView.artifacts.length, 2);
			assert.notEqual(
				evidenceView.artifacts[0].manifest.sha256,
				evidenceView.artifacts[1].manifest.sha256,
			);
			assert.equal(
				evidenceView.findings.find((item) => item.target === "/missing").state,
				"reviewable",
			);
			// Controlled fixture acceptance acting as the local operator on throwaway state.
			await post({ action: "review", revision: 2, ...target });
			const { draft, digest } = await post({
				action: "draft",
				audit,
				exports: true,
			});
			assert.equal(draft.issues.length, 1);
			const approval = {
				action: "approve",
				audit,
				exports: true,
				revision: 2,
				digest,
			};
			const approved = await post(approval);
			assert.deepEqual(await post(approval), approved);
			const base = `/report/${approved.id}`;
			for (const format of ["html", "markdown", "json"]) {
				const response = await read(`${base}/${format}`);
				const body = await response.text();
				assert(body.includes(digest));
				if (format === "json")
					assert.deepEqual(JSON.parse(body).content, draft);
				else
					assert(
						body.includes(
							"Approved details route returned HTTP 404 in both attempts",
						),
					);
				assert.doesNotMatch(body, /<(?:script|iframe|img)/i);
			}
			if (acquisition) {
				const key = randomUUID();
				await post({ action: "acquisition-open", key, source: "manual-one" });
				assert.equal(
					(
						await post({
							action: "acquisition-prepare",
							key,
							report: approved.id,
						})
					).status,
					"draft",
				);
				await post({ action: "acquisition-rehearse", key }, 409);
				const route = `/acquisition/preview/${key}`;
				await call(route, undefined, 401);
				const preview = await read(route);
				assert.equal(preview.headers.get("set-cookie"), null);
				assert.match(await preview.text(), /Synthetic fixture report/);
				await post({ action: "acquisition-rehearse", key });
				await post({ action: "acquisition-revoke", key });
				await read(route, 404);
				const abstain = randomUUID();
				await post({
					action: "acquisition-open",
					key: abstain,
					source: "manual-two",
				});
				assert.equal(
					(
						await post({
							action: "acquisition-prepare",
							key: abstain,
							report: null,
						})
					).status,
					"abstained",
				);
				await post({ action: "acquisition-suppress", source: "manual-two" });
				const { acquisition: queue } = await (
					await read("/api/workspace")
				).json();
				assert(queue.suppressed);
				assert(queue.cases.every((item) => item.draft === null));
			}

			await post({ action: "revoke", report: approved.id });
			await read(`${base}/html`, 404);
			await read(`${base}/json`, 404);
			await read(`${base}/markdown`, 404);
			const summary = await (await read("/api/workspace")).json();
			assert.equal(summary.jobs.length, 2);
			assert.equal(summary.budget.reservedMs, 0);
			assert(summary.budget.settledMs > 0);
			console.log(
				JSON.stringify({
					fixture: acquisition ? "I08 offline QEMU" : "I06 offline QEMU",
					first,
					repeat,
					approvedDigest: digest,
					coverage: draft.coverage,
					confirmed: draft.issues.length,
					revocation: "verified",
					settledMs: summary.budget.settledMs,
					totalHostMs: Math.round(performance.now() - start),
				}),
			);
		}
	} finally {
		server.close();
		await service.stop();
	}
} finally {
	process.chdir(root);
	rmSync(dir, { recursive: true, force: true });
}
