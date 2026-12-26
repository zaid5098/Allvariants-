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

// Review builds before the evidence marker stored the binding only in the operator ledger.
export function wasPilotRun(audit: string) {
	if (
		!lstatSync(".allvariant-data/fixture-operator.sqlite", {
			throwIfNoEntry: false,
		})
	)
		return false;
	using operator = openState("fixture-operator", true);
	return !!(
		operator
			.prepare(
				"SELECT 1 FROM sqlite_schema WHERE type='table' AND name='i09_reservation'",
			)
			.get() &&
		operator.prepare("SELECT 1 FROM i09_reservation WHERE run=?").get(audit)
	);
}
