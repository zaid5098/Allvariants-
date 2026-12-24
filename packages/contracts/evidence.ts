import { z } from "zod";
import { observation } from "./observation.js";

export const fixtureEvidence = z.object({
	observation,
	responses: z.strictObject({
		"/healthy": z.int().min(100).max(599),
		"/missing": z.int().min(100).max(599),
		"/expected": z.int().min(100).max(599),
		"/landing": z.int().min(100).max(599),
		"/challenge": z.int().min(100).max(599),
		"/image": z.int().min(100).max(599),
		"/missing-image": z.int().min(100).max(599),
	}),
	configuration: z.string().regex(/^[a-f0-9]{64}$/),
	image: z.string().regex(/^[a-f0-9]{64}$/),
	fixture: z.string().regex(/^[a-f0-9]{64}$/),
	policy: z.literal("i03-v1"),
	browser: z.literal("Chromium Headless Shell 156.0.8078.79"),
	viewport: z.tuple([z.literal(800), z.literal(600)]),
});
export type FixtureEvidence = z.infer<typeof fixtureEvidence>;
export const attemptOutcome = z.enum([
	"verified",
	"denied",
	"busy",
	"exhausted",
	"expired",
	"cancelled",
	"timeout",
	"containment-failed",
]);
export const fixtureTargets = [
	"/missing",
	"/missing-image",
	"defective",
] as const;
export const reviewDecision = z.enum(["confirm", "dismiss", "revoke"]);

export const fixtureDiagnostic = z.enum([
	"preflight",
	"fixture-policy-denied",
	"probe-incomplete",
	"firewall-policy-changed",
	"LIVE GATE PASS",
	"GET 8080 /",
	"GET 8081 /before",
	"Waiting for browser 0",
]);
