import { founderReadModel } from "./founder/data.js";
import { once } from "node:events";
import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fixtureOwner, openState } from "../runner/state.js";
import { founderHost, operatorServer } from "./http.js";
import { workspace } from "./workspace.js";

const uid = process.getuid?.();
if (uid === undefined || uid === 0)
	throw Error("Unprivileged local operator required");
const mode = process.argv.slice(2).join(" ");
if (mode !== "" && mode !== "--founder") throw Error("Unknown workspace mode");
const founder = mode === "--founder";
using operator = founder ? undefined : openState("fixture-operator");
using evidence = founder ? undefined : openState("fixture-evidence");
using usage = founder ? undefined : openState("fixture-usage");
using audit = founder ? openState("fixture-founder") : undefined;
const owner = fixtureOwner();
const operatorService =
	operator && evidence && usage
		? workspace(
				{ operator, evidence, usage },
				owner,
				process.env,
				`local-operator-${uid}`,
			)
		: undefined;
const service = audit
	? founderReadModel(audit, owner, `local-founder-${uid}`)
	: operatorService;
if (!service) throw Error("Workspace service unavailable");
const { server, key } = operatorServer(service);
const shutdown = new AbortController();
for (const signal of ["SIGINT", "SIGTERM"] as const)
	process.once(signal, () => shutdown.abort());

const directory = mkdtempSync(
	join(tmpdir(), founder ? "allvariant-founder-" : "allvariant-operator-"),
);
try {
	const keyFile = join(directory, founder ? "founder.key" : "operator.key");
	writeFileSync(keyFile, key, { mode: 0o600, flag: "wx" });
	server.listen(founder ? 8643 : 8641, founder ? founderHost : "127.0.0.1");
	await once(server, "listening");
	console.log(
		founder
			? `Founder view at http://${founderHost}:8643/founder`
			: "Fixture workspace at http://127.0.0.1:8641/",
	);
	console.log(`Local ${founder ? "founder" : "operator"} key file: ${keyFile}`);
	try {
		if (!shutdown.signal.aborted) await once(shutdown.signal, "abort");
	} finally {
		const closed = once(server, "close");
		server.close();
		await operatorService?.stop();
		await closed;
	}
} finally {
	rmSync(directory, { recursive: true, force: true });
}
