import { z } from "zod";
export const fixture = z.strictObject({
	scope: z.literal("synthetic-v1"),
	tenantId: z.uuidv4(),
	projectId: z.uuidv4(),
	propertyId: z.uuidv4(),
	catalog: z.strictObject({
		version: z.literal("synthetic-v1"),
		plan: z.literal("fixture-only"),
		requestedRuns: z.literal(0),
		execution: z.literal(false),
	}),
});
export type Fixture = z.infer<typeof fixture>;
