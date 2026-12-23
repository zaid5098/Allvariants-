import { z } from "zod";

const common = {
	id: z.uuidv4(),
	mode: z.literal("fixture"),
	profile: z.literal("offline-qemu"),
	action: z.literal("GET"),
	issuedAt: z.int().nonnegative(),
	expiresAt: z.int().positive(),
};
const budget = {
	bytes: z.literal(1048576),
	pages: z.literal(1),
	concurrency: z.literal(1),
	retries: z.literal(0),
	costMicroUsd: z.literal(0),
	wallMs: z.int().min(1).max(720000),
};
export const fixtureScope = z.discriminatedUnion("revision", [
	z.strictObject({
		...common,
		revision: z.literal("i02-v1"),
		purpose: z.literal("isolation-check"),
		url: z.literal("http://127.0.0.1:8080/check"),
		budget: z.strictObject({ ...budget, requests: z.literal(6) }),
	}),
	z.strictObject({
		...common,
		revision: z.literal("i03-v1"),
		purpose: z.literal("website-checks"),
		url: z.literal("http://127.0.0.1:8080/"),
		budget: z.strictObject({ ...budget, requests: z.literal(13) }),
	}),
]);
export type Scope = z.infer<typeof fixtureScope>;
