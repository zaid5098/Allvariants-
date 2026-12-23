import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";

function run(args) {
	const r = spawnSync(process.execPath, args, {
		encoding: "utf8",
		timeout: 750000,
		maxBuffer: 65536,
	});
	if (r.status !== 0)
		throw Error(
			`Fixture command failed: ${r.status} ${r.stdout?.trim() ?? ""}`,
		);
	return JSON.parse(r.stdout);
}
const runner = [
	"--env-file=db/seeds/runner.env",
	"dist/apps/runner/fixture.js",
];
const first = run([...runner, "--evidence"]);
const read = () => run(["dist/apps/runner/review.js", "read", first.audit]);
assert(first.audit && first.attempt && first.result === "verified");
const initial = read();
assert.equal(
	initial.findings.filter((item) => item.state === "candidate").length,
	3,
);
const repeat = run([...runner, "--repeat", first.audit]);
assert.equal(repeat.result, "verified");
assert.notEqual(first.attempt, repeat.attempt);
const result = read();
assert.deepEqual(
	result.attempts.map((row) => row.outcome),
	["verified", "verified"],
);
assert.deepEqual(
	result.findings.map((row) => row.state),
	["reviewable", "reviewable", "observation"],
);
assert(result.artifacts.every((item) => item.manifest.bytes > 0));
console.log(
	JSON.stringify({
		audit: first.audit,
		attempts: [first, repeat],
		artifacts: result.artifacts.map((item) => item.manifest),
		states: result.findings.map((item) => [item.check, item.state]),
		confirmed: result.findings.filter((item) => item.state === "confirmed")
			.length,
	}),
);
