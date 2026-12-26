import { randomUUID } from "node:crypto";
import type { DatabaseSync } from "node:sqlite";
import type { runnerConfig } from "../../packages/config/runner.js";
import type { FixtureEvidence } from "../../packages/contracts/evidence.js";
import { FixtureSupervisor } from "../../packages/domain/execution.js";
import {
	evidenceStore,
	type Owner,
} from "../../packages/persistence/evidence.js";
import { metered } from "../../packages/persistence/reservations.js";
import { qemu } from "./qemu.js";
import { fixtureOwner, openState, wasPilotRun } from "./state.js";

export const fixtureReservationMs = 710000;

export async function runFixture(
	config: ReturnType<typeof runnerConfig.parse>,
	options: { website: boolean; capture: boolean; repeat?: string; id?: string },
	signal: AbortSignal,
	state?: {
		usage: DatabaseSync;
		evidence: DatabaseSync;
		owner: Owner;
		pilotPhase?: "corroborate" | "before" | "fixed";
		settlePilot?: (finish: (authorized: boolean) => string) => string;
	},
) {
	const now = Date.now();
	const { website, capture, repeat, id = randomUUID() } = options;
	if (
		state?.pilotPhase &&
		(!state.settlePilot ||
			!website ||
			!capture ||
			(state.pilotPhase === "corroborate") !== !!repeat)
	)
		throw Error("Invalid pilot fixture dispatch");
	let pendingEvidence: string | undefined;
	let diagnostic: string | undefined;
	using db = state ? undefined : openState("fixture-usage");
	using local = capture && !state ? openState("fixture-evidence") : undefined;
	const evidenceDb = capture ? (state?.evidence ?? local) : undefined;
	const store =
		evidenceDb && evidenceStore(evidenceDb, state?.owner ?? fixtureOwner());
	if (!state && repeat && wasPilotRun(repeat))
		throw Error("Pilot verification cannot use a generic repeat");
	const audit = store?.begin(
		id,
		repeat,
		state?.settlePilot
			? state.pilotPhase === "corroborate"
				? "corroborate"
				: true
			: false,
	);

	let artifact: FixtureEvidence | undefined;
	const usage = state?.usage ?? db;
	if (!usage) throw Error("Fixture usage unavailable");
	const worker = metered(
		usage,
		qemu(
			(record, body) => {
				pendingEvidence = record;
				artifact = body;
			},
			(phase) => {
				diagnostic = phase;
			},
			state?.pilotPhase === "fixed",
		),
		Number(config.GLOBAL_DAILY_BROWSER_SECONDS) * 1000,
	);
	const result = await new FixtureSupervisor(worker).execute(
		{
			id,
			revision: website ? "i03-v1" : "i02-v1",
			mode: "fixture",
			purpose: website ? "website-checks" : "isolation-check",
			profile: "offline-qemu",
			action: "GET",
			url: website ? "http://127.0.0.1:8080/" : "http://127.0.0.1:8080/check",
			issuedAt: now,
			expiresAt: now + 720000,
			budget: {
				requests: website ? 13 : 6,
				bytes: 1048576,
				pages: 1,
				concurrency: 1,
				retries: 0,
				costMicroUsd: 0,
				wallMs: fixtureReservationMs,
			},
		},
		signal,
	);
	const finish = (authorized: boolean) => {
		const outcome = authorized ? result : "cancelled";
		if (store && audit) store.finish(audit, id, outcome, artifact, diagnostic);
		return outcome;
	};
	const terminal = state?.settlePilot
		? state.settlePilot((authorized) => finish(authorized && !signal.aborted))
		: finish(true);
	return {
		result: terminal,
		audit,
		attempt: audit ? id : undefined,
		diagnostic,
		pendingEvidence,
		elapsedMs: Date.now() - now,
	};
}
