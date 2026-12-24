import { once } from "node:events";
import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fixtureOwner, openState } from "../runner/state.js";
import { operatorServer } from "./http.js";
import { workspace } from "./workspace.js";

const uid = process.getuid?.();
if (uid === undefined || uid === 0)
	throw Error("Unprivileged local operator required");
using operator = openState("fixture-operator");
using evidence = openState("fixture-evidence");
using usage = openState("fixture-usage");
const service = workspace(
	{ operator, evidence, usage },
	fixtureOwner(),
	process.env,
	`local-operator-${uid}`,
);
const { server, key } = operatorServer(service);
const shutdown = new AbortController();
for (const signal of ["SIGINT", "SIGTERM"] as const)
	process.once(signal, () => shutdown.abort());

const directory = mkdtempSync(join(tmpdir(), "allvariant-operator-"));
try {
	const keyFile = join(directory, "operator.key");
	writeFileSync(keyFile, key, { mode: 0o600, flag: "wx" });
	server.listen(8641, "127.0.0.1");
	await once(server, "listening");
	console.log("Fixture workspace at http://127.0.0.1:8641/");
	console.log(`Local operator key file: ${keyFile}`);
	try {
		if (!shutdown.signal.aborted) await once(shutdown.signal, "abort");
	} finally {
		const closed = once(server, "close");
		server.close();
		await service.stop();
		await closed;
	}
} finally {
	rmSync(directory, { recursive: true, force: true });
}
