import { sections, type Section, type founderReadModel } from "./data.js";

const escapeHtml = (input: unknown) =>
	String(input).replace(
		/[&<>"']/g,
		(char) =>
			({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[
				char
			] ?? char,
	);
const date = (ms: unknown) =>
	typeof ms === "number" && Number.isFinite(ms) && Math.abs(ms) <= 8.64e15
		? new Date(ms).toISOString()
		: "Unavailable";
const values = (entries: Record<string, unknown>) =>
	`<dl>${Object.entries(entries)
		.map(
			([label, value]) =>
				`<dt>${escapeHtml(label)}</dt><dd>${escapeHtml(value)}</dd>`,
		)
		.join("")}</dl>`;
const card = (title: string, body: string) =>
	`<section><h2>${escapeHtml(title)}</h2>${body}</section>`;
const unavailable = "<p>Source ledger unavailable.</p>";
const link = (section: Section, label: string) =>
	`<a href="/founder/${section}">${escapeHtml(label)}</a>`;
const seconds = (ms: number) => `${(ms / 1000).toFixed(1)} s`;
function shell(title: string, body: string, current?: Section) {
	const nav = current
		? `<nav aria-label="Founder administration">${Object.entries(sections)
				.map(
					([id, label]) =>
						`<a href="/founder/${id}"${id === current ? ' aria-current="page"' : ""}>${escapeHtml(label)}</a>`,
				)
				.join("")}</nav>`
		: "";
	return `<!doctype html><html lang="en"><head><meta charset="utf-8">
 <meta name="viewport" content="width=device-width, initial-scale=1"><title>${escapeHtml(title)} · Founder administration</title>
 <link rel="stylesheet" href="/workspace.css"><script type="module" src="/founder/session.js"></script></head><body>
 <a class="skip" href="#main">Skip to content</a>
 <header class="top"><div><p class="context">Local founder · Synthetic fixtures · Read only</p><h1>${escapeHtml(title)}</h1></div>
 ${current ? '<button type="button" id="founder-sign-out">Sign out</button>' : ""}</header>
 <main id="main" tabindex="-1">${nav}<p id="founder-message" role="status"></p>${body}</main></body></html>`;
}
export function founderSignIn() {
	return shell(
		"Founder sign-in",
		card(
			"Local access",
			`<form id="founder-login">
 <label for="founder-key">Founder key</label>
 <input id="founder-key" type="password" required autocomplete="off" aria-describedby="founder-help founder-message">
 <p id="founder-help">Use the private key file named by the founder process.</p>
 <button class="primary" type="submit">Sign in</button></form>`,
		),
	);
}
export function founderPage(
	model: ReturnType<typeof founderReadModel>,
	current: Section,
	filter: "all" | "exceptions",
	before: number,
	requestId: string,
) {
	let body: string;
	switch (current) {
		case "overview": {
			const { intake, reports } = model.overview();
			body = `<div class="columns">${card("Synthetic intake", intake ? values({ "Prospect groups": intake.groups, "Recorded source rows": intake.sources, "Withdrawn sources": intake.withdrawn }) : unavailable)}
  ${card(
		"Recorded snapshots",
		(reports
			? values({
					"Historical approvals": reports.recorded,
					"Recorded revocations": reports.revoked,
				})
			: unavailable) +
			"<p>Historical counts include expired or superseded snapshots.</p>",
	)}</div>
  ${card("Operational review", `<p>${link("jobs", "Review exceptions and active fixture jobs")} · ${link("usage", "Check the UTC allowance")}</p>`)}
  ${card("Deferred capabilities", "<p>Customer pipeline, revenue, invoices, refunds, support cases, hosted identities, and administrative changes have no enabled source in this slice.</p>")}`;
			break;
		}
		case "jobs": {
			const result = model.jobs(filter, before);
			const filters = `<nav aria-label="Job filter"><a href="/founder/jobs"${filter === "exceptions" ? ' aria-current="page"' : ""}>Exceptions and active</a>
   <a href="/founder/jobs?filter=all"${filter === "all" ? ' aria-current="page"' : ""}>All jobs</a></nav>`;
			body = card(
				"Scoped fixture jobs",
				filters +
					(result
						? result.jobs.length
							? `<div class="stack">${result.jobs
									.map(
										(job) =>
											`<article><h3>${job.repeat ? "Independent repeat" : "Fixture run"}</h3>${values(
												{
													Job: job.id,
													Outcome: job.outcome,
													Requested: date(job.started),
													Finished:
														job.finished === null
															? "Pending"
															: date(job.finished),
													"Elapsed host time":
														job.finished === null
															? "Pending"
															: seconds(job.finished - job.started),
													"Cancellation requested": job.cancelled
														? "Yes"
														: "No",
													Diagnostic: job.diagnostic ?? "None recorded",
												},
											)}</article>`,
									)
									.join("")}</div>`
							: "<p>No matching fixture jobs.</p>"
						: unavailable) +
					(result?.next
						? `<p><a href="/founder/jobs?filter=${filter}&amp;before=${result.next}">Older jobs</a></p>`
						: ""),
			);
			break;
		}
		case "usage": {
			const usage = model.usage();
			body =
				card(
					"Shared host browser allowance",
					usage
						? values({
								"Period starts (UTC)": date(usage.resetsAt - 86400000),
								"Reset (UTC)": date(usage.resetsAt),
								"Daily allowance": seconds(usage.limitMs),
								Settled: seconds(usage.settledMs),
								Reserved: seconds(usage.reservedMs),
								Remaining: seconds(usage.remainingMs),
							})
						: unavailable,
				) +
				card(
					"Cost boundary",
					"<p>The fixture execution policy permits $0 USD in paid spend. Invoiced costs, revenue and provider estimates are unavailable.</p>",
				);
			break;
		}
		case "system": {
			const system = model.system();
			body =
				card(
					"Local system status",
					values({
						"Founder view": "Responding",
						"Operator job ledger": system.operatorReadable
							? "Readable"
							: "Unavailable",
						"Execution through this view": "Unavailable",
						"Hosted provider health": "Unavailable",
						"Backup and restore evidence": "Unavailable",
					}),
				) +
				card(
					"Recent founder access",
					system.access.length
						? `<div class="stack">${system.access
								.map(
									(event) =>
										`<article>${values({
											Time: date(event.at),
											Actor: event.actor,
											Area: event.target,
											Outcome: event.outcome,
											Request: event.id,
										})}</article>`,
								)
								.join("")}</div>`
						: "<p>No access events recorded.</p>",
				);
			break;
		}
	}
	return shell(
		sections[current],
		`<p class="muted">Rendered ${date(Date.now())} · Refresh to check current records.</p>${body}<p class="muted">Request ${escapeHtml(requestId)}</p>`,
		current,
	);
}
