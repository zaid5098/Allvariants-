import type { FixtureEvidence } from "../contracts/evidence.js";
import { inspect } from "./website.js";

export function findings(first: FixtureEvidence, repeat?: FixtureEvidence) {
	const comparable =
		repeat &&
		first.configuration === repeat.configuration &&
		first.fixture === repeat.fixture &&
		first.policy === repeat.policy &&
		first.browser === repeat.browser;
	const initial = inspect(
		first.observation,
		new Map(Object.entries(first.responses)),
	);
	const next = comparable
		? inspect(repeat.observation, new Map(Object.entries(repeat.responses)))
		: undefined;
	const checks = [
		{
			target: "/missing",
			check: "NAV-02",
			initial: initial.map.pages[1],
			repeat: next?.map.pages[1],
		},
		{
			target: "/missing-image",
			check: "ASSET-01",
			initial: initial.assets[1],
			repeat: next?.assets[1],
		},
		{
			target: "defective",
			check: "UI-02",
			initial: initial.layout[1],
			repeat: next?.layout[1],
		},
	] as const;
	return checks.map((item) => {
		const a = item.initial?.state;
		const b = item.repeat?.state;
		const reproduced =
			a === "candidate" &&
			b === "candidate" &&
			JSON.stringify(item.initial?.observed) ===
				JSON.stringify(item.repeat?.observed);
		let state = "inconclusive";
		if (a === "blocked" || b === "blocked") state = "blocked";
		else if (
			(a === "pass" && b === "candidate") ||
			(a === "candidate" && b === "pass")
		)
			state = "intermittent";
		else if (a === "pass" && (!repeat || b === "pass")) state = "pass";
		else if (reproduced)
			state = item.check === "UI-02" ? "observation" : "reviewable";
		else if (a === "candidate" && !repeat) state = "candidate";
		return {
			...item,
			state,
			severity: "O",
			confidence: reproduced ? "medium" : "unknown",
			relevance: null,
			limitation:
				item.check === "UI-02"
					? "visual-corroboration-required"
					: "fixed-synthetic-desktop",
			diagnosis: "unknown",
			checkVersion: 1,
		};
	});
}
