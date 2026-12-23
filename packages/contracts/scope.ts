import { z } from "zod";

export const fixtureScope = z.strictObject({
	id: z.uuidv4(),
	revision: z.literal("i02-v1"),
	mode: z.literal("fixture"),
	purpose: z.literal("isolation-check"),
	profile: z.literal("offline-qemu"),
	action: z.literal("GET"),
	url: z.literal("http://127.0.0.1:8080/check"),
	issuedAt: z.int().nonnegative(),
	expiresAt: z.int().positive(),
	budget: z.strictObject({
		requests: z.literal(6),
		bytes: z.literal(1048576),
		pages: z.literal(1),
		concurrency: z.literal(1),
		retries: z.literal(0),
		costMicroUsd: z.literal(0),
		wallMs: z.int().min(1).max(720000),
	}),
});
export type Scope = z.infer<typeof fixtureScope>;
