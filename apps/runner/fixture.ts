import { randomUUID } from "node:crypto";
import { lstatSync, mkdirSync } from "node:fs";
import { DatabaseSync } from "node:sqlite";
import { runnerConfig } from "../../packages/config/runner.js";
import { FixtureSupervisor } from "../../packages/domain/execution.js";
import { metered } from "../../packages/persistence/reservations.js";
import { qemu } from "./qemu.js";

const cancel = new AbortController();
for (const event of ["SIGINT", "SIGTERM"] as const)
	process.on(event, () => cancel.abort());
const now = Date.now();
let pendingEvidence: string | undefined;
async function run() {
	const config = runnerConfig.safeParse(process.env);
	if (
		(process.argv.length !== 2 &&
			!(process.argv.length === 3 && process.argv[2] === "--website-checks")) ||
		!config.success
	)
		return "denied";
	process.umask(0o077);
	mkdirSync(".allvariant-data", { recursive: true, mode: 0o700 });
	const directory = lstatSync(".allvariant-data");
	const path = ".allvariant-data/fixture-usage.sqlite";
	const ledger = lstatSync(path, { throwIfNoEntry: false });
	if (
		!directory.isDirectory() ||
		directory.uid !== process.getuid?.() ||
		(directory.mode & 0o077) !== 0 ||
		(ledger &&
			(!ledger.isFile() ||
				ledger.nlink !== 1 ||
				ledger.uid !== directory.uid ||
				(ledger.mode & 0o077) !== 0))
	)
		return "containment-failed";
	using db = new DatabaseSync(path);
	const worker = metered(
		db,
		qemu((record) => {
			pendingEvidence = record;
		}),
		Number(config.data.GLOBAL_DAILY_BROWSER_SECONDS) * 1000,
	);
	const website = process.argv[2] === "--website-checks";
	return await new FixtureSupervisor(worker).execute(
		{
			id: randomUUID(),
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
}
const result = await run().catch(() => "containment-failed");
if (result === "verified" && pendingEvidence) console.log(pendingEvidence);
console.log(
	JSON.stringify({
		mode: "fixture",
		result,
		coverageGap: result !== "verified",
		elapsedMs: Date.now() - now,
	}),
);
if (result !== "verified") process.exitCode = 1;
