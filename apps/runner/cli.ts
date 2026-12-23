import { readFileSync } from "node:fs";
import { config } from "../../packages/config/local.js";
import { verify } from "../../packages/domain/verify.js";
import { memory, store } from "../../packages/persistence/sqlite.js";

try {
	if (process.argv.length !== 2) throw new Error("Unexpected argument");
	config(process.env);
	const db = memory();
	try {
		await verify(
			store(db),
			JSON.parse(readFileSync("db/seeds/fixture.json", "utf8")),
		);
		console.log("Synthetic fixture verified. Execution disabled.");
	} finally {
		db.close();
	}
} catch {
	console.error("Fixture verification failed.");
	process.exitCode = 1;
}
