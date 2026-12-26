import { readFileSync } from "node:fs";
import { createHash } from "node:crypto";
import type { DatabaseSync } from "node:sqlite";
import { z } from "zod";
import { runnerConfig } from "../../packages/config/runner.js";
import {
	attemptOutcome,
	fixtureDiagnostic,
	fixtureTargets,
	reviewDecision,
} from "../../packages/contracts/evidence.js";
import type { Fixture } from "../../packages/contracts/fixture.js";
import {
	evidenceStore,
	requireId,
} from "../../packages/persistence/evidence.js";
import { reports } from "../../packages/persistence/report.js";
import { fixtureUsage } from "../../packages/persistence/reservations.js";
import { renderReport } from "../../packages/reports/render.js";
import { fixtureReservationMs, runFixture } from "../runner/run.js";
import { acquisition, workflowActions } from "./acquisition.js";
import { fixturePilots, pilotActions, type PilotPorts } from "./pilot.js";
import { operatorState } from "./state.js";

const id = z.string().refine((value) => {
	try {
		requireId(value);
		return true;
	} catch {
		return false;
	}
});
const revision = z.int().min(1).max(2);
const permission = z.strictObject({ exports: z.boolean() });
const fingerprint = z.string().regex(/^[a-f0-9]{64}$/);
const actions = z.discriminatedUnion("action", [
	...workflowActions,
	...pilotActions,
	z.strictObject({ action: z.literal("pilot-run"), id, key: id }),
	z.strictObject({ action: z.literal("import"), rows: z.unknown() }),
	z.strictObject({
		action: z.literal("withdraw"),
		source: z.string().regex(/^[a-z0-9-]{1,40}$/),
	}),
	z.strictObject({ action: z.literal("run"), key: id, repeat: id.nullable() }),
	z.strictObject({ action: z.literal("cancel"), job: id }),
	z.strictObject({
		action: z.literal("review"),
		audit: id,
		revision,
		sequence: z.int().min(0),
		target: z.enum(fixtureTargets),
		decision: reviewDecision,
		reason: z.string().max(40),
	}),
	permission.extend({ action: z.literal("draft"), audit: id }),
	permission.extend({
		action: z.literal("approve"),
		audit: id,
		revision,
		digest: fingerprint,
	}),
	z.strictObject({ action: z.literal("revoke"), report: id }),
]);

function approvalId(audit: string, digest: string) {
	const hash = createHash("sha256")
		.update(`i06 ${audit} ${digest}`)
		.digest("hex");
	return `${hash.slice(0, 8)}-${hash.slice(8, 12)}-4${hash.slice(13, 16)}-8${hash.slice(17, 20)}-${hash.slice(20, 32)}`;
}

export function workspace(
	databases: {
		operator: DatabaseSync;
		evidence: DatabaseSync;
		usage: DatabaseSync;
	},
	owner: Fixture,
	env: NodeJS.ProcessEnv,
	actor: string,
	capture = runFixture,
	pilotPorts: PilotPorts = {},
) {
	const config = runnerConfig.safeParse(env);
	let bootId: string | undefined;
	try {
		const value = readFileSync(
			"/proc/sys/kernel/random/boot_id",
			"utf8",
		).trim();
		if (/^[a-f0-9-]{36}$/.test(value)) bootId = value;
	} catch {
		/* Unknown boot identity leaves the interlock in place. */
	}
	const state = operatorState(databases.operator, owner, bootId);
	const evidence = evidenceStore(databases.evidence, owner);
	const report = reports(databases.evidence, owner);
	const pilots = fixturePilots(
		databases.operator,
		databases.evidence,
		databases.usage,
		owner,
		actor,
		pilotPorts,
	);
	const workflow = acquisition(
		databases.operator,
		databases.evidence,
		owner,
		state,
		actor,
	);
	const usage = () => fixtureUsage(databases.usage, Date.now(), 3600000);
	let running:
		| { id: string; stop: AbortController; done: Promise<void> }
		| undefined;
	let draining = false;
	function audit(value: string) {
		if (!state.ownsAudit(value)) throw Error("Audit unavailable");
		return evidence.read(value);
	}
	function capacity() {
		if (draining || !config.success)
			return "Execution disabled by fixture configuration";
		if (state.active()) return "A fixture job is active or awaiting cleanup";
		if (usage().remainingMs < fixtureReservationMs)
			return "Insufficient daily browser budget for another reservation";
		return null;
	}
	function launch(
		job: string,
		repeat: string | null,
		profile: ReturnType<typeof runnerConfig.parse>,
		pilotRun = false,
	) {
		const stop = new AbortController();
		const allowed = (now: number) => {
			const current = state.job(job);
			return (
				!stop.signal.aborted &&
				current?.finished === null &&
				current.cancelled === null &&
				pilots.allowed(job, now)
			);
		};
		const cancel = () => {
			try {
				if (pilotRun ? !allowed(pilots.observe()) : state.job(job)?.cancelled)
					stop.abort();
			} catch {
				stop.abort();
			}
		};
		const timer = setInterval(cancel, 250);
		const done = Promise.resolve().then(async () => {
			let result: Awaited<ReturnType<typeof runFixture>> | undefined;
			try {
				cancel();
				if (pilotRun && stop.signal.aborted) {
					state.finish(job, undefined, "cancelled");
					return;
				}
				result = await capture(
					profile,
					{
						website: true,
						capture: true,
						repeat: repeat ?? undefined,
						id: job,
					},
					stop.signal,
					{
						...databases,
						owner,
						settlePilot: pilotRun
							? (finish) => {
									pilots.observe();
									return state.transaction(() =>
										finish(allowed(pilots.clock())),
									);
								}
							: undefined,
					},
				);
				const receipt = result;
				const finish = () => {
					const outcome =
						pilotRun && !allowed(pilots.clock())
							? "cancelled"
							: attemptOutcome.parse(receipt.result);
					if (
						receipt.audit &&
						(receipt.attempt !== job || receipt.audit !== (repeat ?? job))
					)
						throw Error("Fixture receipt mismatch");
					if (outcome === "verified" && !receipt.audit)
						throw Error("Missing fixture receipt");
					state.finish(
						job,
						receipt.audit,
						outcome,
						fixtureDiagnostic.safeParse(receipt.diagnostic).data,
					);
				};
				if (pilotRun) {
					pilots.observe();
					state.transaction(finish);
				} else finish();
			} catch {
				// The persisted active row remains interlocked if the ledger cannot be updated.
				try {
					state.finish(job, undefined, "containment-failed");
				} catch {
					/* fail closed */
				}
			} finally {
				clearInterval(timer);
				running = undefined;
			}
		});
		running = { id: job, stop, done };
	}
	return {
		summary() {
			const now = pilots.observe();
			return {
				prospects: state.prospects(),
				acquisition: workflow.summary(),
				jobs: state.jobs(),
				blocked: capacity(),
				budget: usage(),
				pilots: pilots.list().map((value) => pilots.status(value, now)),
				fixture: {
					policy: "i03-v1",
					method: "GET",
					origin: "http://127.0.0.1:8080",
					profile: "offline-qemu",
					reservedMs: fixtureReservationMs,
					costMicroUsd: 0,
				},
			};
		},
		audit(value: string) {
			const view = audit(value);
			return {
				audit: view.audit,
				revision: view.revision,
				attempts: view.attempts,
				coverage: view.coverage,
				artifacts: view.artifacts.map(
					(item) =>
						item && {
							manifest: item.manifest,
							environment: {
								browser: item.capture.browser,
								viewport: item.capture.viewport,
								policy: item.capture.policy,
								configuration: item.capture.configuration,
								fixture: item.capture.fixture,
							},
						},
				),
				findings: view.findings,
				reviews: view.reviews,
				repeat:
					!pilots.reservation(value) &&
					view.attempts.length === 1 &&
					view.findings.some(
						(item) => item.state === "candidate" && item.check !== "UI-02",
					),
				reports: report.ids(value).map((key) => {
					try {
						const stored = report.read(key, false);
						return {
							id: key,
							available: true,
							exports: stored.content.exportsAllowed,
							expires: stored.content.expiresAt,
						};
					} catch {
						return { id: key, available: false, exports: false };
					}
				}),
			};
		},
		report(value: string, format: "html" | "json" | "markdown") {
			const body = renderReport(report.read(value, format !== "html"), format);
			if (format !== "html") state.exported(value, format, actor);
			return body;
		},
		preview(key: string) {
			return workflow.preview(key);
		},
		assertPreviewAvailable(key: string) {
			workflow.assertPreviewAvailable(key);
		},
		pilotReport(credential: unknown, pilotId: string, snapshotId: string) {
			if (draining) throw Error("Fixture report unavailable");
			pilots.observe();
			return state.transaction(() =>
				pilots.viewer(credential, pilotId, snapshotId, (audit) =>
					state.ownsAudit(audit),
				),
			);
		},
		action(input: unknown) {
			const request = actions.parse(input);
			switch (request.action) {
				case "import":
					return state.import(request.rows);
				case "withdraw":
					return state.withdraw(request.source);
				case "pilot-quote":
				case "pilot-invoice":
				case "pilot-payment":
				case "pilot-authorize":
				case "pilot-activate":
				case "pilot-effort":
					return pilots.action(request);
				case "pilot-revoke": {
					const result = pilots.action(request);
					if (running && pilots.reservation(running.id)?.pilot === request.id)
						running.stop.abort();
					return result;
				}
				case "pilot-run": {
					const { key, id } = request;
					const reservation = pilots.reservation(key);
					const existing = state.job(key);
					if (existing) {
						if (reservation?.pilot !== id)
							throw Error("Fixture job key conflict");
						return existing;
					}
					pilots.observe();
					const accepted = state.start(key, null, () => {
						if (!config.success || capacity())
							throw Error("Fixture execution unavailable");
						pilots.reserve(id, key);
					});
					if (!accepted && pilots.reservation(key)?.pilot !== id)
						throw Error("Fixture job key conflict");
					if (accepted && config.success) launch(key, null, config.data, true);
					return state.job(key);
				}

				case "run": {
					const { key, repeat } = request;
					if (pilots.reservation(key)) throw Error("Fixture job key conflict");
					const accepted = state.start(key, repeat, () => {
						if (!config.success || capacity())
							throw Error("Fixture execution unavailable");
						if (repeat) {
							if (pilots.reservation(repeat))
								throw Error("Pilot verification cannot use a generic repeat");
							const view = audit(repeat);
							if (
								view.attempts.length !== 1 ||
								!view.findings.some(
									(item) =>
										item.state === "candidate" && item.check !== "UI-02",
								)
							)
								throw Error("Repeat unavailable");
						}
					});
					if (accepted && config.success) launch(key, repeat, config.data);
					return state.job(key);
				}
				case "cancel": {
					const current = state.cancel(request.job);
					if (!current) throw Error("Job unavailable");
					if (current.finished === null && running?.id === request.job)
						running.stop.abort();
					return current;
				}
				case "review": {
					if (!state.ownsAudit(request.audit)) throw Error("Audit unavailable");
					const { audit, revision, target, sequence, decision, reason } =
						request;
					const args = [audit, revision, target, sequence] as const;
					if (decision === "revoke") evidence.revoke(...args, actor, reason);
					else evidence.review(...args, decision, actor, reason);
					return { ok: true };
				}
				case "draft":
					audit(request.audit);
					return report.draft(request.audit, request.exports);
				case "approve": {
					audit(request.audit);
					const approved = report.approve(
						approvalId(request.audit, request.digest),
						request.audit,
						request.revision,
						request.digest,
						request.exports,
						actor,
					);
					return { id: approved.id };
				}
				case "acquisition-open":
				case "acquisition-prepare":
				case "acquisition-rehearse":
				case "acquisition-revoke":
				case "acquisition-suppress":
					return workflow.action(request);
				case "revoke":
					if (!report.revoke(request.report, actor))
						throw Error("Report unavailable");
					return { ok: true };
			}
		},
		async stop() {
			draining = true;
			workflow.stop();
			if (running) {
				running.stop.abort();
				await running.done;
			}
		},
	};
}
