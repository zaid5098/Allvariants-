import { randomBytes, timingSafeEqual } from "node:crypto";
import { readFileSync } from "node:fs";
import {
	createServer,
	type IncomingMessage,
	type ServerResponse,
} from "node:http";
import { resolve } from "node:path";
import { z } from "zod";
import type { workspace } from "./workspace.js";

const maxBody = 32768;
const sessionDuration = 8 * 60 * 60 * 1000;
const login = z.strictObject({ token: z.string().regex(/^[a-f0-9]{64}$/) });
const cookieName = "av_fixture_session";
const assets = {
	"/": ["index.html", "text/html; charset=utf-8"],
	"/workspace.css": ["workspace.css", "text/css; charset=utf-8"],
	"/workspace.js": ["workspace.js", "text/javascript; charset=utf-8"],
} as const;
const headers = {
	"Cache-Control": "no-store",
	"Content-Security-Policy":
		"default-src 'none'; script-src 'self'; style-src 'self'; connect-src 'self'; form-action 'none'; base-uri 'none'; frame-ancestors 'none'",
	"Cross-Origin-Resource-Policy": "same-origin",
	"Referrer-Policy": "no-referrer",
	"X-Content-Type-Options": "nosniff",
	"X-Frame-Options": "DENY",
	"X-Robots-Tag": "noindex, nofollow",
};
function reply(response: ServerResponse, status: number, body: unknown) {
	response.writeHead(status, {
		...headers,
		"Content-Type": "application/json; charset=utf-8",
	});
	response.end(JSON.stringify(body));
}
async function readBody(request: IncomingMessage) {
	const size = Number(request.headers["content-length"]);
	if (
		!Number.isInteger(size) ||
		size < 1 ||
		size > maxBody ||
		request.headers["content-type"] !== "application/json"
	)
		throw Error("Invalid body");
	const chunks: Buffer[] = [];
	let total = 0;
	for await (const chunk of request) {
		total += chunk.length;
		if (total > size) throw Error("Body exceeds limit");
		chunks.push(chunk);
	}
	if (total !== size) throw Error("Incomplete body");
	return JSON.parse(
		new TextDecoder("utf-8", { fatal: true }).decode(Buffer.concat(chunks)),
	);
}

export function operatorServer(
	service: ReturnType<typeof workspace>,
	key = randomBytes(32).toString("hex"),
) {
	let session: { token: string; expires: number } | undefined;
	const publicFiles = Object.entries(assets).map(([url, [file, media]]) => ({
		url,
		media,
		body: readFileSync(resolve("apps/operator/public", file)),
	}));
	const server = createServer(
		{ maxHeaderSize: 8192, requestTimeout: 10000, headersTimeout: 5000 },
		async (request, response) => {
			const port = server.address();
			if (!port || typeof port === "string")
				return reply(response, 503, { error: "Workspace unavailable" });
			const host = `127.0.0.1:${port.port}`;
			const sending = request.method === "POST";
			const reading = request.method === "GET";
			if (
				request.socket.remoteAddress !== "127.0.0.1" ||
				request.headers.host !== host ||
				(!reading && !sending) ||
				(sending && request.headers.origin !== `http://${host}`) ||
				["cross-site", "same-site"].includes(
					request.headers["sec-fetch-site"] ?? "",
				)
			)
				return reply(response, 403, { error: "Workspace access denied" });

			const path = request.url ?? "";
			const asset = publicFiles.find((file) => file.url === path);
			if (reading && asset) {
				response.writeHead(200, { ...headers, "Content-Type": asset.media });
				return response.end(asset.body);
			}
			const authorized = () =>
				!!session &&
				Date.now() < session.expires &&
				request.headers.cookie
					?.split(";")
					.filter((item) => item.trim().startsWith(`${cookieName}=`))
					.map((item) => item.trim())
					.join(";") === `${cookieName}=${session.token}`;
			if (sending && path === "/api/login") {
				try {
					const { token } = login.parse(await readBody(request));
					if (
						!timingSafeEqual(Buffer.from(token, "hex"), Buffer.from(key, "hex"))
					)
						return reply(response, 401, { error: "Operator key denied" });
					session = {
						token: randomBytes(32).toString("hex"),
						expires: Date.now() + sessionDuration,
					};
					response.setHeader(
						"Set-Cookie",
						`${cookieName}=${session.token}; Path=/; HttpOnly; SameSite=Strict; Max-Age=${sessionDuration / 1000}`,
					);
					return reply(response, 200, { ok: true });
				} catch {
					return reply(response, 400, { error: "Invalid sign-in request" });
				}
			}
			if (!authorized())
				return reply(response, 401, {
					error: "Local operator sign-in required",
				});
			if (sending && path === "/api/logout") {
				session = undefined;
				response.setHeader(
					"Set-Cookie",
					`${cookieName}=; Path=/; HttpOnly; SameSite=Strict; Max-Age=0`,
				);
				return reply(response, 200, { ok: true });
			}

			try {
				if (reading && path === "/api/workspace")
					return reply(response, 200, service.summary());
				const audit = /^\/api\/audit\/([a-z0-9-]{36})$/.exec(path)?.[1];
				if (reading && audit) return reply(response, 200, service.audit(audit));
				const report = /^\/report\/([a-z0-9-]{36})\/(html|markdown|json)$/.exec(
					path,
				);
				if (reading && report?.[1]) {
					const format = z.enum(["html", "markdown", "json"]).parse(report[2]);
					const body = service.report(report[1], format);
					if (format !== "html")
						response.setHeader(
							"Content-Disposition",
							`attachment; filename="fixture-issue-packet.${format === "markdown" ? "md" : "json"}"`,
						);
					response.writeHead(200, {
						...headers,
						"Content-Type":
							format === "html"
								? "text/html; charset=utf-8"
								: "application/octet-stream",
						...(format === "html"
							? {
									"Content-Security-Policy":
										"default-src 'none'; style-src 'unsafe-inline'; form-action 'none'; base-uri 'none'; frame-ancestors 'none'",
								}
							: {}),
					});
					return response.end(body);
				}
				if (sending && path === "/api/action") {
					const input = await readBody(request);
					if (!authorized())
						return reply(response, 401, {
							error: "Local operator sign-in required",
						});
					return reply(response, 200, service.action(input));
				}
				return reply(response, 404, { error: "Workspace route unavailable" });
			} catch (error) {
				if (error instanceof z.ZodError || error instanceof SyntaxError)
					return reply(response, 400, { error: "Invalid fixture input" });
				return reply(response, sending ? 409 : 404, {
					error: sending
						? "Action denied or state changed. Refresh and review the current record."
						: "This record is unavailable or expired.",
				});
			}
		},
	);
	server.setTimeout(15000, (socket) => socket.destroy());
	server.maxConnections = 32;
	return { server, key };
}
