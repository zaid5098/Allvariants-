import { randomUUID } from "node:crypto";
import { runnerConfig } from "../../packages/config/runner.js";
import type { FixtureEvidence } from "../../packages/contracts/evidence.js";
import { FixtureSupervisor } from "../../packages/domain/execution.js";
import { metered } from "../../packages/persistence/reservations.js";
import { qemu } from "./qemu.js";
import { localEvidence, openState } from "./state.js";

const cancel = new AbortController();
for (const event of ["SIGINT", "SIGTERM"] as const)
	process.on(event, () => cancel.abort());
const now = Date.now();
let pendingEvidence: string | undefined;
let diagnostic: string | undefined;
let receipt: { audit: string; attempt: string } | undefined;
async function run() {
	const config = runnerConfig.safeParse(process.env);
	const args = process.argv.slice(2);
	const capture = args.length === 1 && args[0] === "--evidence";
	const repeat =
		args.length === 2 && args[0] === "--repeat" ? args[1] : undefined;
	const website =
		capture ||
		repeat !== undefined ||
		(args.length === 1 && args[0] === "--website-checks");
	if (!config.success || (!website && args.length)) return "denied";
	using db = openState("fixture-usage");
	using evidenceDb =
		capture || repeat !== undefined ? openState("fixture-evidence") : undefined;
	const store = evidenceDb && localEvidence(evidenceDb);
	const id = randomUUID();
	const audit = store?.begin(id, repeat);
	if (audit) receipt = { audit, attempt: id };
	let artifact: FixtureEvidence | undefined;
	const worker = metered(
		db,
		qemu(
			(record, body) => {
				pendingEvidence = record;
				artifact = body;
			},
			(phase) => {
				diagnostic = phase;
			},
		),
		Number(config.data.GLOBAL_DAILY_BROWSER_SECONDS) * 1000,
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
				wallMs: 710000,
			},
		},
		cancel.signal,
	);
	if (store && audit) store.finish(audit, id, result, artifact, diagnostic);
	return result;
}
const result = await run().catch(() => "containment-failed");
if (result === "verified" && pendingEvidence && !receipt)
	console.log(pendingEvidence);
console.log(
	JSON.stringify({
		mode: "fixture",
		...receipt,
		diagnostic: result === "verified" ? undefined : diagnostic,
		result,
		coverageGap: result !== "verified",
		elapsedMs: Date.now() - now,
	}),
);
if (result !== "verified") process.exitCode = 1;
