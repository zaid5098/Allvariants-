import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const output = readFileSync(0, "utf8");
assert(output.length <= 65536);
const [record, result, ...extra] = output
	.trim()
	.split("\n")
	.map((line) => JSON.parse(line));
assert.equal(extra.length, 0);
assert.equal(result?.result, "verified");
assert.equal(result.coverageGap, false);
assert(Number.isFinite(result.elapsedMs) && result.elapsedMs > 0);
const { website } = record;
assert.equal(website.fixtureRevision, "i03-v1");
assert.equal(website.coverage, "partial");
assert.equal(website.confirmed, 0);
assert.deepEqual(
	website.map.pages.map(({ state, reason }) => [state, reason]),
	[
		["pass", "loaded"],
		["candidate", "missing-page"],
		["pass", "expected-redirect"],
		["blocked", "challenge"],
		["inconclusive", "timeout"],
	],
);
assert.deepEqual(
	website.map.skipped.map(({ reason }) => reason),
	["policy-denied", "action-denied"],
);
assert.deepEqual(
	website.assets.map(({ state }) => state),
	["pass", "candidate"],
);
assert.deepEqual(
	website.layout.map(({ state }) => state),
	["pass", "candidate", "not-applicable"],
);
process.stdout.write(output);
