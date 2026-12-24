import { fixtureEvidence } from "../../packages/contracts/evidence.js";
export const capture = fixtureEvidence.parse({
	observation: {
		routes: [
			[200, "/healthy", false, false],
			[404, "/missing", false, false],
			[200, "/landing", true, false],
			[403, "/challenge", false, true],
			["timeout"],
		],
		images: ["loaded", "error"],
		layout: [
			["clear", "covered", "hidden"],
			["clear", "covered", "hidden"],
		],
		excluded: true,
		actionSkipped: true,
	},
	responses: {
		"/healthy": 200,
		"/missing": 404,
		"/expected": 302,
		"/landing": 200,
		"/challenge": 403,
		"/image": 200,
		"/missing-image": 404,
	},
	configuration: "a".repeat(64),
	image: "b".repeat(64),
	fixture: "c".repeat(64),
	policy: "i03-v1",
	browser: "Chromium Headless Shell 156.0.8078.79",
	viewport: [800, 600],
});
