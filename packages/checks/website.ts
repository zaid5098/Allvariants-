import type { Observation } from "../contracts/observation.js";

export const registry = [
	{
		key: "NAV-02",
		version: 1,
		action: "GET",
		observation: "approved same-origin link response",
	},
	{
		key: "ASSET-01",
		version: 1,
		action: "GET",
		observation: "required visible image load",
	},
	{
		key: "UI-02",
		version: 1,
		action: "observe",
		observation: "two center-point hit tests of a critical link",
	},
] as const;
type State =
	| "pass"
	| "candidate"
	| "blocked"
	| "inconclusive"
	| "not-applicable";
const routePaths = [
	"/healthy",
	"/missing",
	"/expected",
	"/challenge",
	"/slow",
] as const;

export function inspect(
	data: Observation,
	served: ReadonlyMap<string, number>,
) {
	const pages = data.routes.map((attempt, index) => {
		const requested = routePaths[index] ?? "";
		const expected = index === 2 ? "/landing" : requested;
		const [status, effective, redirected, challenge] = attempt;
		let state: State = "inconclusive";
		let reason: string =
			typeof status === "string" ? status : "unexpected-response";
		if (typeof status === "number") {
			if (challenge || status === 401 || status === 403 || status === 429) {
				state = "blocked";
				reason = challenge ? "challenge" : "access-denied";
			} else if (
				effective === expected &&
				redirected === (index === 2) &&
				served.get(effective) === status &&
				(index !== 2 || served.get(requested) === 302)
			) {
				if (status === 200) {
					state = "pass";
					reason = redirected ? "expected-redirect" : "loaded";
				}
				if (status === 404 || status === 410) {
					state = "candidate";
					reason = "missing-page";
				}
			}
		}
		return {
			check: registry[0],
			requested,
			expected: { effective: expected, status: 200 },
			observed: attempt,
			state,
			reason,
		};
	});
	const assets = (["/image", "/missing-image"] as const).map((path, index) => {
		const observed = data.images[index];
		const status = served.get(path);
		const state: State =
			observed === "loaded" && status === 200
				? "pass"
				: observed === "error" && status === 404
					? "candidate"
					: "inconclusive";
		return {
			check: registry[1],
			path,
			expected: "visible image loads",
			observed: { load: observed, status },
			state,
		};
	});
	const layout = (["healthy", "defective", "hidden"] as const).map(
		(id, index) => {
			const first = data.layout[0][index];
			const repeat = data.layout[1][index];
			const state: State =
				first !== repeat
					? "inconclusive"
					: id === "hidden"
						? first === "hidden"
							? "not-applicable"
							: "inconclusive"
						: first === "clear"
							? "pass"
							: first === "covered"
								? "candidate"
								: "inconclusive";
			return {
				check: registry[2],
				id,
				expected:
					id === "hidden" ? "optional element hidden" : "center unobstructed",
				observed: [first, repeat],
				state,
			};
		},
	);
	return {
		schemaVersion: 1,
		fixtureRevision: "i03-v1",
		profile: "offline-qemu-desktop",
		coverage: "partial",
		map: {
			root: "/",
			pages,
			skipped: [
				{ path: "/excluded", reason: "policy-denied" },
				{ path: "/purchase", reason: "action-denied" },
			],
		},
		assets,
		layout,
		confirmed: 0,
	};
}
