import {
	fixtureTargets,
	reviewDecision,
} from "../../packages/contracts/evidence.js";
import { localEvidence, openState } from "./state.js";

try {
	const [
		command,
		audit,
		revision,
		target,
		sequence,
		decision,
		reason,
		...extra
	] = process.argv.slice(2);
	if (!audit || extra.length) throw Error("Invalid command");
	using db = openState("fixture-evidence");
	const store = localEvidence(db);
	if (command === "read" && process.argv.length === 4)
		console.log(JSON.stringify(store.read(audit)));
	else if (command === "review") {
		const location = fixtureTargets.find((item) => item === target);
		if (
			!reason ||
			!location ||
			!revision ||
			!sequence ||
			!/^\d{1,6}$/.test(sequence) ||
			!/^\d$/.test(revision)
		)
			throw Error("Invalid review");
		const action = reviewDecision.parse(decision);
		const actor = `local-operator-${process.getuid?.()}`;
		const args = [audit, Number(revision), location, Number(sequence)] as const;
		console.log(
			JSON.stringify(
				action === "revoke"
					? store.revoke(...args, actor, reason)
					: store.review(...args, action, actor, reason),
			),
		);
	} else throw Error("Invalid command");
} catch {
	console.error("Evidence request denied or unavailable");
	process.exitCode = 1;
}
