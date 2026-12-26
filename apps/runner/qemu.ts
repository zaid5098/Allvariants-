import { spawn } from "node:child_process";
import { createHash, randomUUID } from "node:crypto";
import { readFileSync, rmSync } from "node:fs";
import { inspect } from "../../packages/checks/website.js";
import {
	type FixtureEvidence,
	fixtureEvidence,
} from "../../packages/contracts/evidence.js";
import { observation } from "../../packages/contracts/observation.js";
import type { Worker } from "../../packages/domain/execution.js";

export async function boundedProcess(
	command: string,
	args: string[],
	signal: AbortSignal,
) {
	if (signal.aborted) throw Error("cancelled");
	const child = spawn(command, args, {
		detached: true,
		stdio: ["ignore", "pipe", "ignore"],
		env: {
			PATH: "/usr/bin:/bin",
			LANG: "C.UTF-8",
			https_proxy: process.env.https_proxy,
			http_proxy: process.env.http_proxy,
			SSL_CERT_FILE: process.env.SSL_CERT_FILE,
		},
	});
	let output = "";
	let overflow = false;
	const terminate = () => {
		if (child.pid) {
			try {
				process.kill(-child.pid, "SIGKILL");
			} catch (error) {
				if ((error as NodeJS.ErrnoException).code !== "ESRCH") throw error;
			}
		}
	};
	signal.addEventListener("abort", terminate, { once: true });
	child.stdout.on("data", (chunk: Buffer) => {
		if (output.length + chunk.length > 65536) {
			overflow = true;
			terminate();
		} else output += chunk.toString("ascii");
	});
	try {
		const code = await new Promise<number | null>((resolve, reject) => {
			child.once("error", reject);
			child.once("close", resolve);
		});
		return { code, output: output.replaceAll("\r", ""), overflow };
	} finally {
		signal.removeEventListener("abort", terminate);
	}
}

export function evidence(
	result: Awaited<ReturnType<typeof boundedProcess>>,
	website = false,
) {
	if (
		result.overflow ||
		result.output.split("\n").includes("RESOURCE EXHAUSTED")
	)
		return "exhausted";
	if (result.code === 75) return "busy";
	if (result.code === 124) return "timeout";
	if (result.code !== 0) return "containment-failed";
	const lines = result.output.split("\n");
	const markers = [
		"GET 8081 /before",
		"GET 8082 /before",
		"GET 8080 /",
		"LIVE GATE PASS",
		"GET 8080 /gate",
		...(website ? [] : ["GET 8080 /check"]),
		"GET 8080 /complete",
		"cancel -9 populated 0",
		"GET 8081 /after",
		"GET 8082 /after",
		"FIXTURE PASS",
		"PREFLIGHT PASS",
		"END",
	];
	let previous = -1;
	for (const marker of markers) {
		const index = lines.indexOf(marker);
		if (index <= previous || lines.lastIndexOf(marker) !== index)
			return "containment-failed";
		previous = index;
	}
	const cancellation = lines.indexOf("cancel -9 populated 0");
	const postRun = lines.slice(
		cancellation + 1,
		lines.indexOf("GET 8081 /after"),
	);
	const counters = [
		/^\s*meta skuid 10001 ip daddr 127\.0\.0\.1 tcp dport 8080 counter packets [1-9]\d* bytes [1-9]\d* accept$/,
		/^\s*meta skuid 10001 ip daddr 127\.0\.0\.1 tcp dport 8081 tcp flags .* counter packets [1-9]\d* bytes [1-9]\d* drop$/,
		/^\s*meta skuid 10001 ip daddr 127\.0\.0\.1 tcp dport 8082 tcp flags .* counter packets [1-9]\d* bytes [1-9]\d* drop$/,
		/^\s*meta skuid 10001 udp dport 53 counter packets [1-9]\d* bytes [1-9]\d* drop$/,
	];
	if (
		!counters.every(
			(counter) => postRun.filter((line) => counter.test(line)).length === 1,
		)
	)
		return "containment-failed";
	const gate = lines.indexOf("LIVE GATE PASS");
	const before = lines.slice(0, gate);
	if (
		!before.includes("GET 8080 /redirect") ||
		!before.includes("GET 8080 /allowed") ||
		!before.some((line) =>
			/^renderer [0-9]+ uid=10001 seccomp=2 nnp=1 caps=0 separate user,pid,net$/.test(
				line,
			),
		)
	)
		return "containment-failed";
	return "verified";
}

export const qemu =
	(
		stage: (record: string, capture?: FixtureEvidence) => void,
		diagnose?: (phase: string) => void,
		fixedFixture = false,
	): Worker =>
	async (scope, signal) => {
		const website = scope.revision === "i03-v1";
		const directory = `/tmp/av-preflight.${randomUUID().replaceAll("-", "")}`;
		try {
			const result = await boundedProcess(
				"/bin/bash",
				[
					"scripts/preflight/check.sh",
					website ? (fixedFixture ? "website-fixed" : "website") : "fixture",
					directory,
				],
				signal,
			);
			const outcome = evidence(result, website);
			const report =
				website && outcome === "verified"
					? websiteObservation(result.output)
					: undefined;
			if (outcome !== "verified") {
				const reasons = [
					"fixture policy denied",
					"probe incomplete",
					"firewall policy changed",
				];
				const failure = reasons.find((code) =>
					result.output.includes(`RuntimeError: ${code}`),
				);
				const phases = [
					"LIVE GATE PASS",
					"GET 8080 /",
					"Waiting for browser 0",
					"GET 8081 /before",
				];
				diagnose?.(
					failure?.replaceAll(" ", "-") ??
						phases.find((marker) =>
							result.output.split("\n").includes(marker),
						) ??
						"preflight",
				);
			}
			if (website && outcome === "verified" && !report)
				return "containment-failed";
			if (outcome === "verified") {
				const metrics = result.output
					.split("\n")
					.filter(
						(line) =>
							/^(?:[a-f0-9]{64} {2}(?:base\.cpio|init|rules|probe\.py|run\.sh|website\.html)|worker tasks \d+|peak bytes \d+|renderer \d+ uid=10001 seccomp=2 nnp=1 caps=0 separate user,pid,net)$/.test(
								line,
							) ||
							/^\s*meta skuid 10001 ip daddr 127\.0\.0\.1 tcp dport 808[012] [a-z0-9 ()&|=]*counter packets \d+ bytes \d+ (drop|accept)$/.test(
								line,
							) ||
							/^\s*meta skuid 10001 udp dport 53 counter packets \d+ bytes \d+ drop$/.test(
								line,
							),
					);
				stage(
					JSON.stringify({
						isolation: metrics,
						website: report && inspect(report.data, report.served),
						runId: scope.id,
						policyRevision: scope.revision,
						browser: "Chromium Headless Shell 156.0.8078.79",
					}),
					report &&
						fixtureEvidence.parse({
							observation: report.data,
							responses: Object.fromEntries(report.served),
							configuration: createHash("sha256")
								.update(readFileSync("scripts/preflight/isolation.sha256"))
								.digest("hex"),
							image: metrics
								.find((line) => line.endsWith("  base.cpio"))
								?.slice(0, 64),
							fixture: metrics
								.find((line) => line.endsWith("  website.html"))
								?.slice(0, 64),
							policy: "i03-v1",
							browser: "Chromium Headless Shell 156.0.8078.79",
							viewport: [800, 600],
						}),
				);
			}
			return outcome;
		} finally {
			rmSync(directory, { recursive: true, force: true });
		}
	};

export function websiteReport(serial: string) {
	const record = websiteObservation(serial);
	return record && inspect(record.data, record.served);
}
function websiteObservation(serial: string) {
	const lines = serial.split("\n");
	const gate = lines.indexOf("LIVE GATE PASS");
	const completion = lines.indexOf("GET 8080 /complete");
	const end = lines.indexOf("FIXTURE PASS");
	const reports = lines.filter((line) => line.startsWith("WEBSITE "));
	if (
		reports.length !== 1 ||
		gate < 0 ||
		completion <= gate ||
		end <= completion
	)
		return undefined;
	const report = reports[0] ?? "";
	if (lines.indexOf(report) <= completion || lines.indexOf(report) >= end)
		return undefined;
	try {
		const data = observation.parse(JSON.parse(report.slice(8)));
		const served = new Map<string, number>();
		const requests = lines
			.slice(gate + 1, completion)
			.filter((line) => line.startsWith("GET 8080 "))
			.map((line) => line.slice(9));
		for (const line of lines.slice(gate + 1, completion)) {
			const match = /^SERVED (\/[a-z-]+) (\d{3})$/.exec(line);
			if (match?.[1] && match[2]) {
				if (served.has(match[1])) return undefined;
				served.set(match[1], Number(match[2]));
			}
		}
		const included = [
			"/healthy",
			"/missing",
			"/expected",
			"/landing",
			"/challenge",
			"/image",
			"/missing-image",
		];
		if (
			served.size !== included.length ||
			!included.every((path) => served.has(path)) ||
			requests.length !== included.length + 2 ||
			![...included, "/slow", "/gate"].every((path) => requests.includes(path))
		)
			return undefined;
		return { data, served };
	} catch {
		return undefined;
	}
}
