import { execFileSync } from "node:child_process";
import { lstatSync, readFileSync } from "node:fs";

const git = (...args) =>
	execFileSync("git", args, { encoding: "utf8", maxBuffer: 32 * 1024 * 1024 });
const secret =
	/-----BEGIN (?:[A-Z]+ )*PRIVATE KEY-----|(?:gh[pousr]_|github_pat_|sk_live_|sk-proj-|AKIA)[a-zA-Z0-9_-]{16,}|(?:password|secret|api[_-]?key|token)\s*[:=]\s*["'][^"'\s]{8,}["']/i;
const privateFile =
	/(^|\/)(?:\.env(?!\.example$).*|\.dev\.vars.*|\.allvariant-data|.*\.(?:pem|key|sqlite3?|har|trace)|storageState\.json)(\/|$)/i;
function check(name, body) {
	if (privateFile.test(name) || secret.test(body))
		throw Error("Potential credential or private file (redacted)");
}
for (const entry of git("ls-files", "--stage", "-z")
	.split("\0")
	.filter(Boolean)) {
	const tab = entry.indexOf("\t");
	const [mode, hash, stage] = entry.slice(0, tab).split(" ");
	if (!["100644", "100755"].includes(mode) || stage !== "0") {
		throw Error("Unexpected Git index entry (redacted)");
	}
	check(entry.slice(tab + 1), git("cat-file", "blob", hash));
}
for (const name of git(
	"ls-files",
	"--cached",
	"--others",
	"--exclude-standard",
	"-z",
)
	.split("\0")
	.filter(Boolean)) {
	if (!lstatSync(name, { throwIfNoEntry: false })) continue;
	if (!lstatSync(name).isFile())
		throw Error("Unexpected worktree entry (redacted)");
	check(name, readFileSync(name, "utf8"));
}
for (const line of git("rev-list", "--objects", "--all").trim().split("\n")) {
	const [hash, ...path] = line.split(" ");
	if (git("cat-file", "-t", hash).trim() === "blob")
		check(path.join(" "), git("cat-file", "blob", hash));
}
