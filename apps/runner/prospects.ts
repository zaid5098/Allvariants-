import { importProspects } from "../../packages/domain/prospect.js";

try {
	const [, , flag, source] = process.argv;
	if (
		process.argv.length !== 2 &&
		(process.argv.length !== 4 ||
			flag !== "--withdraw" ||
			!source ||
			!/^[a-z0-9-]{1,40}$/.test(source))
	)
		throw Error("Unexpected arguments");
	let input = "";
	const decoder = new TextDecoder("utf-8", { fatal: true });
	let bytes = 0;
	for await (const chunk of process.stdin) {
		bytes += chunk.length;
		if (bytes > 32768) throw Error("Input limit");
		input += decoder.decode(chunk, { stream: true });
	}
	input += decoder.decode();
	console.log(
		JSON.stringify(
			importProspects(JSON.parse(input), new Set(source ? [source] : [])),
		),
	);
} catch {
	console.error("Invalid synthetic prospect import");
	process.exitCode = 1;
}
