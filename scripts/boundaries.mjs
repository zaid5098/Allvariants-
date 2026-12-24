import { readdirSync, readFileSync } from "node:fs";
import { dirname, relative, resolve } from "node:path";
import ts from "typescript";

const allowed = {
	checks: ["contracts", "checks"],
	reports: ["contracts"],
	contracts: ["zod", "contracts"],
	domain: ["contracts"],
	config: ["zod"],
	persistence: [
		"persistence",
		"domain",
		"contracts",
		"checks",
		"node:crypto",
		"node:fs",
		"node:sqlite",
	],
};
for (const path of readdirSync("packages", { recursive: true })) {
	if (!path.endsWith(".ts")) continue;
	const file = resolve("packages", path);
	const tree = ts.createSourceFile(
		file,
		readFileSync(file, "utf8"),
		ts.ScriptTarget.Latest,
	);
	function visit(node) {
		if (
			ts.isCallExpression(node) &&
			(node.expression.kind === ts.SyntaxKind.ImportKeyword ||
				node.expression.getText(tree) === "require")
		)
			throw Error("Use static imports");
		if (node.moduleSpecifier) {
			const name = node.moduleSpecifier.text;
			const target = name.startsWith(".")
				? relative("packages", resolve(dirname(file), name)).split("/")[0]
				: name;
			if (!allowed[path.split("/")[0]]?.includes(target))
				throw Error(`Unexpected dependency in ${path}`);
		}
		ts.forEachChild(node, visit);
	}
	visit(tree);
}
