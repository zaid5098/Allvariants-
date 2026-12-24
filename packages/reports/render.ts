import { type ApprovedReport, approvedReport } from "../contracts/report.js";

type Section = { heading: string; lines: string[] };
const notice =
	"Local synthetic fixture. A saved copy cannot be recalled after expiry or revocation.";

function sections(raw: ApprovedReport): Section[] {
	const { id, approvedAt, contentDigest, content } = approvedReport.parse(raw);
	const { coverage } = content;
	const sections: Section[] = [
		{
			heading: "Snapshot",
			lines: [
				`Report ${id}`,
				`Audit ${content.audit}, reviewed revision ${content.revision}`,
				`Content digest ${contentDigest}`,
				`Source revision digest ${content.sourceRevision}`,
				`Schema ${content.schemaVersion}, template ${content.templateVersion}`,
				`Observed ${new Date(content.observedAt).toISOString()}`,
				`Approved ${new Date(approvedAt).toISOString()}`,
				`Expires ${new Date(content.expiresAt).toISOString()}`,
				content.scope,
				notice,
			],
		},
		{
			heading: "Coverage",
			lines: [
				`Execution outcome: ${content.outcome}`,
				`${coverage.passed} passed, ${coverage.blocked} blocked, ${coverage.inconclusive} inconclusive, ${coverage.skipped} skipped or inapplicable.`,
				`${coverage.observations} observations and ${coverage.unconfirmed} other unconfirmed signals. These are withheld from the issue list.`,
				content.issues.length === 0
					? "No confirmed issues in the sampled coverage."
					: `${content.issues.length} confirmed issues in the sampled coverage.`,
				...content.limitations,
			],
		},
	];
	for (const issue of content.issues) {
		sections.push({
			heading: issue.title,
			lines: [
				`Issue ${issue.issueId}, ${issue.check} v${issue.checkVersion}, ${issue.state}`,
				`Review sequence ${issue.reviewSequence}, reviewed ${new Date(issue.reviewedAt).toISOString()}`,
				`Observation time: ${new Date(issue.observedAt).toISOString()}`,
				`Target fixture path: ${issue.target}`,
				`Environment: ${issue.environment.fixture}, ${issue.environment.browser}, ${issue.environment.viewport.join(" × ")}`,
				`Severity ${issue.severity}, confidence ${issue.confidence}`,
				`Journey: ${issue.journey}`,
				`Expected: ${issue.expected}`,
				`Observed: ${issue.observed}`,
				`Effect in scope: ${issue.impact}`,
				`Suggested next action: ${issue.suggestedAction}`,
				...issue.reproduction.map(
					(step, index) => `Reproduce ${index + 1}. ${step}`,
				),
				...issue.acceptance.map(
					(criterion, index) => `Acceptance ${index + 1}. ${criterion}`,
				),
				...issue.evidence.map(
					(ref, index) =>
						`Attempt ${issue.attempts[index]} — evidence SHA-256 ${ref}`,
				),
			],
		});
	}
	return sections;
}
const html = (text: string) =>
	text
		.replaceAll("&", "&amp;")
		.replaceAll("<", "&lt;")
		.replaceAll(">", "&gt;")
		.replaceAll('"', "&quot;");
const markdown = (text: string) =>
	text.replace(/[\\`*_{}[\]()#+.!|<>-]/g, "\\$&");

export function renderReport(
	raw: ApprovedReport,
	format: "html" | "markdown" | "json",
) {
	const report = approvedReport.parse(raw);
	if (format !== "html" && !report.content.exportsAllowed)
		throw Error("Export unavailable");
	if (format === "json")
		return `${JSON.stringify({ ...report, sharingNotice: notice }, null, 2)}\n`;
	if (format === "markdown")
		return (
			`# ${report.content.label}\n\n` +
			sections(report)
				.map(
					({ heading, lines }) =>
						`## ${markdown(heading)}\n\n${lines.map((line) => `- ${markdown(line)}`).join("\n")}\n`,
				)
				.join("\n")
		);
	return `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; base-uri 'none'; form-action 'none'; style-src 'unsafe-inline'">
<meta name="referrer" content="no-referrer"><meta name="robots" content="noindex, nofollow">
<title>${html(report.content.label)}</title>
<style>body{font:1rem/1.65 system-ui,sans-serif;color:#182136;background:#fafaf7;margin:0}main{max-width:72ch;margin:auto;padding:clamp(1rem,5vw,3rem);overflow-wrap:anywhere}section{border-top:1px solid #707888;margin-top:2rem}li{margin:.45rem 0}</style>
</head><body><main><h1>${html(report.content.label)}</h1>
${sections(report)
	.map(
		({ heading, lines }) =>
			`<section><h2>${html(heading)}</h2><ul>${lines.map((line) => `<li>${html(line)}</li>`).join("")}</ul></section>`,
	)
	.join("\n")}
</main></body></html>\n`;
}
