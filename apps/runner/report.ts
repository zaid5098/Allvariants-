import { randomUUID } from "node:crypto";
import { reports } from "../../packages/persistence/report.js";
import { renderReport } from "../../packages/reports/render.js";
import { fixtureOwner, openState } from "./state.js";

try {
	const [mode, id, ...args] = process.argv.slice(2);
	if (!id) throw Error("Missing identifier");
	using db = openState("fixture-evidence");
	const store = reports(db, fixtureOwner());
	const actor = `local-operator-${process.getuid?.()}`;
	if (
		mode === "draft" &&
		(args.length === 0 || (args.length === 1 && args[0] === "--exports"))
	) {
		console.log(JSON.stringify(store.draft(id, args[0] === "--exports")));
	} else if (
		mode === "approve" &&
		(args.length === 2 || (args.length === 3 && args[2] === "--exports"))
	) {
		const [revision, digest] = args;
		if (!digest || !revision || !["1", "2"].includes(revision))
			throw Error("Invalid approval");
		const report = store.approve(
			randomUUID(),
			id,
			Number(revision),
			digest,
			args[2] === "--exports",
			actor,
		);
		console.log(
			JSON.stringify({
				id: report.id,
				revision: report.content.revision,
				contentDigest: report.contentDigest,
			}),
		);
	} else if (mode === "revoke" && !args.length) {
		store.revoke(id, actor);
	} else if (
		mode === "render" &&
		args.length === 1 &&
		(args[0] === "html" || args[0] === "markdown" || args[0] === "json")
	) {
		process.stdout.write(
			renderReport(store.read(id, args[0] !== "html"), args[0]),
		);
	} else throw Error("Invalid command");
} catch {
	console.error("Report request denied or unavailable");
	process.exitCode = 1;
}
