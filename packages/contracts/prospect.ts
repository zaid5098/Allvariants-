import { z } from "zod";

const rating = z.int().min(0).max(4).nullable();
export const prospectRow = z.strictObject({
	company: z.string().trim().min(1).max(80),
	url: z.string().min(1).max(256),
	cohort: z.literal("synthetic"),
	source: z.strictObject({
		id: z.string().regex(/^[a-z0-9-]{1,40}$/),
		kind: z.literal("manual-fixture"),
	}),
	factors: z.tuple([rating, rating, rating, rating, rating, rating]),
});
