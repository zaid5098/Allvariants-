import { runnerConfig } from "../../packages/config/runner.js";
import { runFixture } from "./run.js";

const cancel = new AbortController();
for (const event of ["SIGINT", "SIGTERM"] as const)
	process.on(event, () => cancel.abort());

const now = Date.now();
async function run(): Promise<
	Partial<Awaited<ReturnType<typeof runFixture>>> & { result: string }
> {
	const config = runnerConfig.safeParse(process.env);
	const args = process.argv.slice(2);
	const capture = args.length === 1 && args[0] === "--evidence";
	const repeat =
		args.length === 2 && args[0] === "--repeat" ? args[1] : undefined;
	const website =
		capture ||
		repeat !== undefined ||
		(args.length === 1 && args[0] === "--website-checks");
	if (!config.success || (!website && args.length)) return { result: "denied" };
	return runFixture(
		config.data,
		{ website, capture: capture || repeat !== undefined, repeat },
		cancel.signal,
	);
}

const { result, audit, attempt, diagnostic, pendingEvidence } =
	await run().catch(
		() =>
			({ result: "containment-failed" }) as Awaited<
				ReturnType<typeof runFixture>
			>,
	);
if (result === "verified" && pendingEvidence && !audit)
	console.log(pendingEvidence);
console.log(
	JSON.stringify({
		mode: "fixture",
		audit,
		attempt,
		diagnostic: result === "verified" ? undefined : diagnostic,
		result,
		coverageGap: result !== "verified",
		elapsedMs: Date.now() - now,
	}),
);
if (result !== "verified") process.exitCode = 1;
