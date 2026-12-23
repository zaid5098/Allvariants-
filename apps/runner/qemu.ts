import { spawn } from "node:child_process";
import { randomUUID } from "node:crypto";
import { rmSync } from "node:fs";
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

export function evidence(result: Awaited<ReturnType<typeof boundedProcess>>) {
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
		"GET 8080 /check",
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

export const qemu: Worker = async (_, signal) => {
	const directory = `/tmp/av-preflight.${randomUUID().replaceAll("-", "")}`;
	try {
		const result = await boundedProcess(
			"/bin/bash",
			["scripts/preflight/check.sh", "fixture", directory],
			signal,
		);
		const outcome = evidence(result);
		if (outcome === "verified") {
			const metrics = result.output
				.split("\n")
				.filter(
					(line) =>
						/^(?:[a-f0-9]{64} {2}(?:base\.cpio|init|rules|probe\.py|run\.sh)|worker tasks \d+|peak bytes \d+|renderer \d+ uid=10001 seccomp=2 nnp=1 caps=0 separate user,pid,net)$/.test(
							line,
						) ||
						/^\s*meta skuid 10001 ip daddr 127\.0\.0\.1 tcp dport 808[012] [a-z0-9 ()&|=]*counter packets \d+ bytes \d+ (drop|accept)$/.test(
							line,
						) ||
						/^\s*meta skuid 10001 udp dport 53 counter packets \d+ bytes \d+ drop$/.test(
							line,
						),
				);
			console.log(JSON.stringify({ isolation: metrics }));
		}
		return outcome;
	} finally {
		rmSync(directory, { recursive: true, force: true });
	}
};
