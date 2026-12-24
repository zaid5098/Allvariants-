import { z } from "zod";
import { attemptOutcome } from "./evidence.js";

const hex = z.string().regex(/^[a-f0-9]{64}$/);
const text = z
	.string()
	.min(1)
	.max(256)
	.regex(/^[a-zA-Z0-9 .,'()/-]+$/);
const issue = z.strictObject({
	issueId: z.string().regex(/^i03-v1-(?:NAV-02|ASSET-01)$/),
	check: z.enum(["NAV-02", "ASSET-01"]),
	checkVersion: z.literal(1),
	target: z.enum(["/missing", "/missing-image"]),
	title: text,
	expected: text,
	observed: text,
	journey: text,
	impact: text,
	suggestedAction: text,
	reproduction: z.array(text).length(2),
	acceptance: z.array(text).length(2),
	severity: z.literal("S3"),
	confidence: z.literal("high"),
	state: z.literal("confirmed"),
	environment: z.strictObject({
		fixture: z.literal("i03-v1"),
		browser: z.literal("Chromium Headless Shell 156.0.8078.79"),
		viewport: z.tuple([z.literal(800), z.literal(600)]),
	}),
	attempts: z.array(z.uuidv4()).length(2),
	evidence: z.array(hex).length(2),
	observedAt: z.int().positive(),
	reviewSequence: z.int().positive(),
	reviewedAt: z.int().positive(),
});
export const reportProjection = z.strictObject({
	schemaVersion: z.literal(1),
	templateVersion: z.literal(1),
	label: z.literal("Synthetic fixture report"),
	audit: z.uuidv4(),
	revision: z.union([z.literal(1), z.literal(2)]),
	exportsAllowed: z.boolean(),
	outcome: attemptOutcome,
	observedAt: z.int().positive(),
	expiresAt: z.int().positive(),
	scope: text,
	coverage: z.strictObject({
		passed: z.int().min(0).max(10),
		blocked: z.int().min(0).max(10),
		inconclusive: z.int().min(0).max(10),
		skipped: z.int().min(0).max(10),
		observations: z.int().min(0).max(10),
		unconfirmed: z.int().min(0).max(10),
	}),
	sourceEvidence: z.array(hex).max(2),
	sourceRevision: hex,
	issues: z.array(issue).max(2),
	limitations: z.array(text).length(3),
});
export type ReportProjection = z.infer<typeof reportProjection>;
export const approvedReport = z.strictObject({
	id: z.uuidv4(),
	approvedAt: z.int().positive(),
	contentDigest: hex,
	content: reportProjection,
});
export type ApprovedReport = z.infer<typeof approvedReport>;
