import { prospectRow } from "../contracts/prospect.js";

type Row = ReturnType<typeof prospectRow.parse>;
const weights = [25, 20, 15, 20, 15, 5] as const;

export function scoreFit(factors: Row["factors"]) {
	let coverage = 0;
	let lower = 0;
	for (const [index, weight] of weights.entries()) {
		const value = factors[index];
		if (value == null) continue;
		coverage += weight;
		lower += (weight * value) / 4;
	}
	return {
		version: "fit_v0",
		lower,
		upper: lower + 100 - coverage,
		coverage,
		tier:
			lower >= 70 && coverage >= 80
				? "A"
				: lower >= 50 && coverage >= 65
					? "B"
					: "hold",
	};
}

function canonical(input: string) {
	if (
		!/^https?:\/\//i.test(input) ||
		input.includes("\\") ||
		[...input].some((character) => character.charCodeAt(0) <= 32)
	)
		throw Error("Invalid fixture URL");
	const url = new URL(input);
	if (
		url.hostname !== "fixture.invalid" ||
		url.username ||
		url.password ||
		url.port
	)
		throw Error("Invalid fixture URL");
	url.hash = "";
	return url.href;
}

// Keep source rows as the audit trail. Recompute groups when an observation is withdrawn.
export function importProspects(
	input: unknown,
	withdrawn: ReadonlySet<string> = new Set(),
) {
	if (!Array.isArray(input) || input.length < 1 || input.length > 100)
		throw Error("Invalid fixture rows");
	const sources = new Map<string, Row & { canonicalUrl: string }>();
	for (const raw of input) {
		const row = prospectRow.parse(raw);
		const candidate = { ...row, canonicalUrl: canonical(row.url) };
		const prior = sources.get(row.source.id);
		if (
			prior &&
			JSON.stringify({ ...prior, url: prior.canonicalUrl }) !==
				JSON.stringify({ ...candidate, url: candidate.canonicalUrl })
		)
			throw Error("Conflicting source identity");
		if (!prior) sources.set(row.source.id, candidate);
	}
	for (const id of withdrawn)
		if (!sources.has(id)) throw Error("Unknown source identity");
	const groups = new Map<string, Array<Row & { canonicalUrl: string }>>();
	for (const row of sources.values()) {
		if (withdrawn.has(row.source.id)) continue;
		const key = JSON.stringify([row.canonicalUrl, row.company.toLowerCase()]);
		const group = groups.get(key) ?? [];
		group.push(row);
		groups.set(key, group);
	}
	return {
		schemaVersion: 1,
		withdrawn: [...withdrawn],
		sources: [...sources.values()],
		prospects: [...groups.values()].map((rows) => ({
			property: rows[0]?.canonicalUrl,
			company: rows[0]?.company,
			permission: "unapproved",
			observations: rows.map((row) => ({
				source: row.source,
				url: row.url,
				factors: row.factors,
				fit: scoreFit(row.factors),
			})),
		})),
	};
}
