import { lstatSync, mkdirSync, readFileSync } from "node:fs";
import { DatabaseSync } from "node:sqlite";
import { fixture } from "../../packages/contracts/fixture.js";
import { evidenceStore } from "../../packages/persistence/evidence.js";

export function openState(
	name:
		| "fixture-usage"
		| "fixture-evidence"
		| "fixture-operator"
		| "fixture-founder",
	readOnly = false,
) {
	process.umask(0o077);
	if (!readOnly)
		mkdirSync(".allvariant-data", { recursive: true, mode: 0o700 });
	const directory = lstatSync(".allvariant-data");
	const path = `.allvariant-data/${name}.sqlite`;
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
		throw Error("Unsafe state");
	return new DatabaseSync(path, { readOnly });
}
export function fixtureOwner() {
	return fixture.parse(
		JSON.parse(readFileSync("db/seeds/fixture.json", "utf8")),
	);
}
export function localEvidence(db: DatabaseSync) {
	return evidenceStore(db, fixtureOwner());
}
