import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { copyFileSync, mkdirSync, mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { resolve } from "node:path";
import { backup, DatabaseSync } from "node:sqlite";

const root = process.cwd();
const report = resolve(root, "dist/apps/runner/report.js");
// Allow only host package-fetch configuration and basic process settings.
const env = {
	PATH: process.env.PATH,
	LANG: "C.UTF-8",
	https_proxy: process.env.https_proxy,
	http_proxy: process.env.http_proxy,
	SSL_CERT_FILE: process.env.SSL_CERT_FILE,
	AI_ENABLED: "false",
};
function run(args, cwd = root, expected = 0) {
	const result = spawnSync(process.execPath, args, {
		cwd,
		env,
		encoding: "utf8",
		timeout: 750000,
		maxBuffer: 65536,
	});
	assert.equal(
		result.status,
		expected,
		`Unexpected command status: ${result.status} ${result.stdout?.trim() ?? ""}`,
	);
	return result.stdout;
}

const supplied = process.argv[2];
assert(process.argv.length <= 3);
const receipt = supplied
	? { audit: supplied }
	: JSON.parse(
			run([
				"--env-file=db/seeds/runner.env",
				"dist/apps/runner/fixture.js",
				"--evidence",
			]),
		);
assert.match(receipt.audit, /^[a-f0-9-]{36}$/);
const dir = mkdtempSync(resolve(tmpdir(), "i05-verification-"));
try {
	mkdirSync(resolve(dir, ".allvariant-data"), { mode: 0o700 });
	mkdirSync(resolve(dir, "db/seeds"), { recursive: true });
	copyFileSync("db/seeds/fixture.json", resolve(dir, "db/seeds/fixture.json"));
	const file = resolve(dir, ".allvariant-data/fixture-evidence.sqlite");
	{
		using db = new DatabaseSync(".allvariant-data/fixture-evidence.sqlite", {
			readOnly: true,
		});
		process.umask(0o077);
		await backup(db, file);
	}
	const call = (args, code = 0) => run([report, ...args], dir, code);
	const draft = JSON.parse(call(["draft", receipt.audit, "--exports"]));
	assert.equal(draft.draft.outcome, "verified");
	assert.equal(draft.draft.issues.length, 0);
	assert(draft.draft.coverage.blocked > 0);
	assert.equal(call(["render", receipt.audit, "json"], 1), "");
	const approved = JSON.parse(
		call([
			"approve",
			receipt.audit,
			String(draft.draft.revision),
			draft.digest,
			"--exports",
		]),
	);
	const json = JSON.parse(call(["render", approved.id, "json"]));
	const html = call(["render", approved.id, "html"]);
	const md = call(["render", approved.id, "markdown"]);
	assert.deepEqual(json.content, draft.draft);
	assert.equal(json.contentDigest, draft.digest);
	for (const text of [md, html]) {
		assert(text.includes(draft.digest));
		assert(text.includes("No confirmed issues in the sampled coverage"));
		assert.doesNotMatch(text, /<(?:script|iframe|img)|https?:\/\//);
	}
	call(["revoke", approved.id]);
	assert.equal(call(["render", approved.id, "html"], 1), "");
	assert.equal(call(["render", approved.id, "json"], 1), "");
	console.log(
		JSON.stringify({
			receipt,
			report: approved,
			coverage: json.content.coverage,
			issues: 0,
			revocation: "verified",
		}),
	);
} finally {
	rmSync(dir, { recursive: true, force: true });
}
