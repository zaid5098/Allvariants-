import { z } from "zod";
import { fixture } from "../../packages/contracts/fixture.js";

export const day = 86400000;
export const schedule = z
	.strictObject({
		owner: fixture,
		revision: z.uuidv4(),
		recipe: z.literal("NAV-02/v1:/missing:800x600"),
		zone: z
			.string()
			.max(80)
			.regex(/^[A-Za-z][A-Za-z0-9_+/-]*$/),
		first: z.iso.date(),
		days: z.int().min(1).max(31),
		minute: z.int().min(0).max(1439),
		starts: z.int().positive(),
		ends: z.int().positive(),
		attempts: z.int().positive().max(62),
	})
	.refine((p) => p.ends > p.starts && p.ends - p.starts <= 33 * day);
export type Plan = z.infer<typeof schedule>;

// Daily local slots. Sample both offsets around a transition, then round-trip
// each candidate. A gap becomes visible at the first valid minute after it.
export function slots(p: Plan) {
	const fmt = new Intl.DateTimeFormat("sv-SE", {
		timeZone: p.zone,
		dateStyle: "short",
		timeStyle: "short",
		hourCycle: "h23",
	});
	const local = (t: number) =>
		Date.parse(`${fmt.format(t).replace(" ", "T")}Z`);
	const rows = [];
	for (let d = 0; d < p.days; d++) {
		const wall = Date.parse(p.first) + d * day + p.minute * 60000;
		const offsets = new Set(
			[-2, -1, 0, 1, 2].map((n) => {
				const t = wall + n * day;
				return local(t) - t;
			}),
		);
		const match = (w: number) =>
			Math.min(
				...Array.from(offsets, (o) => w - o).filter((t) => local(t) === w),
			);
		let due = match(wall);
		const gap = !Number.isFinite(due);
		for (let i = 1; !Number.isFinite(due) && i <= 1440; i++)
			due = match(wall + i * 60000);
		if (!Number.isSafeInteger(due)) throw Error("Invalid local slot");
		if (due >= p.starts && due < p.ends)
			rows.push({ slot: new Date(wall).toISOString().slice(0, 16), due, gap });
	}
	if (!rows.length) throw Error("Empty term");
	return rows;
}
