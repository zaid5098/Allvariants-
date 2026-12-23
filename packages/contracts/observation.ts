import { z } from "zod";

const route = z.union([
	z.tuple([
		z.int().min(100).max(599),
		z.enum([
			"/healthy",
			"/missing",
			"/landing",
			"/expected",
			"/challenge",
			"/slow",
		]),
		z.boolean(),
		z.boolean(),
	]),
	z.tuple([z.enum(["timeout", "transport"])]),
]);
const image = z.enum(["loaded", "error", "timeout"]);
const layout = z.enum(["hidden", "unknown", "clear", "covered"]);
const sample = z.tuple([layout, layout, layout]);
export const observation = z.strictObject({
	routes: z.tuple([route, route, route, route, route]),
	images: z.tuple([image, image]),
	layout: z.tuple([sample, sample]),
	excluded: z.literal(true),
	actionSkipped: z.literal(true),
});
export type Observation = z.infer<typeof observation>;
