const find = (id) => document.getElementById(id);
const create = (tag, text, ...children) => {
	const item = document.createElement(tag);
	if (text != null) item.textContent = text;
	item.append(...children);
	return item;
};
const line = (text) => create("p", text);
const pretty = (value) => JSON.stringify(value, null, 2);
const time = (value) => (value ? new Date(value).toISOString() : "Pending");
const seconds = (value) => (value / 1000).toFixed(1);
const status = (text) => {
	find("status").textContent = text;
};
function error(text) {
	find("error").textContent = text;
	find("error").hidden = !text;
}
function button(label, fn, disabled = false) {
	const node = create("button", label);
	node.type = "button";
	node.disabled = disabled;
	node.addEventListener("click", fn);
	return node;
}
function link(text, url) {
	const node = create("a", text);
	node.href = url;
	return node;
}
function disclosure(label, content) {
	return create("details", null, create("summary", label), content);
}
function labeledValues(values) {
	const list = create("dl");
	for (const [name, value] of Object.entries(values))
		list.append(create("dt", name), create("dd", value));
	return list;
}
let signedIn = false;
let pending = false;
let activeRead = false;
let blocked = true;
let selected;
let lastSummary = "";
let lastJobs = "";
let lastProspects = "";
let retryRun;
let jobTimer;
let auditTimer;

async function request(path, body) {
	const response = await fetch(
		path,
		body === undefined
			? {}
			: {
					method: "POST",
					headers: { "Content-Type": "application/json" },
					body: JSON.stringify(body),
				},
	);
	if (response.status === 401 && path !== "/api/login") {
		signedOut();
		throw Error("Sign in with the local operator key.");
	}
	const value = await response.json();
	if (!response.ok) {
		const fault = new Error(value.error || "Workspace request failed.");
		fault.status = response.status;
		throw fault;
	}
	return value;
}
function signedOut() {
	signedIn = false;
	clearInterval(jobTimer);
	clearTimeout(auditTimer);
	selected = undefined;
	retryRun = undefined;
	lastSummary = lastJobs = lastProspects = "";
	lastAcquisition = "";
	lastPilots = "";
	find("pilot-list").replaceChildren();
	find("pilot-quote").replaceChildren();
	find("acquisition-list").replaceChildren();
	find("workspace").hidden = true;
	find("sign-out").hidden = true;
	find("login").hidden = false;
	find("prospect-list").replaceChildren();
	find("jobs").replaceChildren();
	find("budget").replaceChildren();
	find("audit").replaceChildren(
		line("Open evidence from a completed fixture run."),
	);
	find("prospect-form").reset();
	status("Local operator sign-in required.");
	find("login-title").focus();
}
function renderProspects(prospects) {
	const list = find("prospect-list");
	const nodes = prospects.prospects.map((item) => {
		const records = create("ul");
		for (const row of item.observations) {
			records.append(
				create(
					"li",
					null,
					line(`Source ${row.source.id} · ${row.source.kind} · ${row.url}`),
					line(
						`Fit ${row.fit.lower}–${row.fit.upper} · ${row.fit.coverage}% factor coverage · ${row.fit.tier}`,
					),
					button(`Withdraw ${row.source.id}`, () => {
						if (
							confirm(
								`Withdraw source ${row.source.id} from prospect qualification? Its provenance is retained.`,
							)
						)
							mutate(
								{ action: "withdraw", source: row.source.id },
								"Source withdrawn.",
							);
					}),
				),
			);
		}
		return create(
			"article",
			null,
			create("h3", item.company),
			line(`${item.property} · scope ${item.permission}`),
			records,
		);
	});
	if (!nodes.length) nodes.push(line("No active synthetic prospects."));
	if (prospects.withdrawn.length)
		nodes.push(line(`Withdrawn sources · ${prospects.withdrawn.join(", ")}`));
	list.replaceChildren(...nodes);
}
function renderJobs(jobs) {
	const nodes = jobs.map((job) => {
		const label =
			job.outcome ??
			(job.cancelled
				? "Cancellation requested"
				: "Accepted · awaiting verified outcome");
		const elements = [
			create("h3", job.repeat ? "Independent repeat" : "Owned fixture run"),
			labeledValues({
				State: label,
				Job: job.id,
				...(job.diagnostic ? { Diagnostic: job.diagnostic } : {}),
				Requested: time(job.started),
				Completed: time(job.finished),
				...(job.finished
					? {
							"Elapsed host time": `${seconds(job.finished - job.started)} seconds`,
						}
					: {}),
			}),
		];
		if (job.outcome === "verified" && job.audit)
			elements.push(button("Open evidence", () => openAudit(job.audit)));
		if (!job.finished)
			elements.push(
				button(
					"Cancel fixture run",
					() => {
						if (confirm(`Request cancellation for fixture job ${job.id}?`))
							mutate(
								{ action: "cancel", job: job.id },
								"Cancellation request recorded.",
							);
					},
					!!job.cancelled,
				),
			);
		if (job.finished && job.outcome !== "verified")
			elements.push(
				line("Coverage gap. This attempt produced no verified evidence."),
			);
		return create("article", null, ...elements);
	});
	find("jobs").replaceChildren(
		...(nodes.length ? nodes : [line("No fixture jobs requested.")]),
	);
}
function syncControls() {
	find("run").disabled = blocked || pending || !signedIn;
	find("refresh").disabled = pending;
}
let lastAcquisition = "";
function renderAcquisition(view) {
	const serialized = JSON.stringify(view);
	if (serialized === lastAcquisition) return;
	lastAcquisition = serialized;
	const list = find("acquisition-list");
	const hadFocus = list.contains(document.activeElement);
	const basis = line(view.basis);
	const content = [basis];
	if (view.suppressed)
		content.push(
			line("Fixture host suppressed. Draft and preview access are blocked."),
		);
	if (!view.sources.length)
		content.push(line("Import a synthetic source to start a review."));
	for (const row of view.sources) {
		if (view.cases.some((item) => item.source === row.id)) continue;
		content.push(
			button(
				`Review source ${row.id}`,
				() =>
					mutate(
						{
							action: "acquisition-open",
							key: crypto.randomUUID(),
							source: row.id,
						},
						"Source review recorded.",
					),
				view.suppressed,
			),
		);
	}
	if (!view.suppressed && view.sources.length) {
		content.push(
			button("Record fixture opt-out", () => {
				if (
					confirm(
						"Suppress this synthetic host and block all its drafts and previews?",
					)
				)
					mutate(
						{ action: "acquisition-suppress", source: view.sources[0].id },
						"Fixture opt-out recorded.",
					);
			}),
		);
	}
	for (const item of view.cases) {
		const card = create(
			"article",
			null,
			create("h3", `Source ${item.source}`),
			line(`Status: ${item.status}`),
		);
		if (
			item.status === "review" &&
			!view.suppressed &&
			view.sources.some((row) => row.id === item.source)
		) {
			const field = create("input");
			field.id = `fixture-report-${item.id}`;
			field.maxLength = 36;
			field.autocomplete = "off";
			const label = create("label", "Approved fixture report ID");
			label.htmlFor = field.id;
			card.append(
				label,
				field,
				button("Prepare reviewed draft", () =>
					mutate(
						{
							action: "acquisition-prepare",
							key: item.id,
							report: field.value.trim(),
						},
						"Fixture review decision recorded.",
					),
				),
				button("Record honest abstention", () =>
					mutate(
						{ action: "acquisition-prepare", key: item.id, report: null },
						"Abstention recorded.",
					),
				),
			);
		}
		if (item.status === "abstained")
			card.append(
				line(
					"No supported finding selected for this rehearsal. No draft prepared.",
				),
			);
		if (item.available) {
			const preview = link(
				"Open recipient preview (new tab)",
				`/acquisition/preview/${item.id}`,
			);
			preview.target = "_blank";
			preview.rel = "noopener";
			card.append(
				line(item.draft),
				line(`Message reference: ${item.version}`),
				preview,
			);
			if (item.status === "draft")
				card.append(
					button(
						"Record manual rehearsal",
						() => {
							if (
								confirm(
									"Record review of the simulated outreach draft? No message is sent.",
								)
							)
								mutate(
									{ action: "acquisition-rehearse", key: item.id },
									"Manual rehearsal recorded.",
								);
						},
						!item.previewed,
					),
				);
		}
		if (!["revoked", "abstained"].includes(item.status))
			card.append(
				button("Revoke rehearsal access", () => {
					if (confirm("Revoke this rehearsal draft and its future previews?"))
						mutate(
							{ action: "acquisition-revoke", key: item.id },
							"Rehearsal access revoked.",
						);
				}),
			);
		content.push(card);
	}
	if (view.history.length) {
		const history = create("ul");
		for (const row of view.history)
			history.append(
				create(
					"li",
					`${time(row.at)} · ${row.event} · ${row.id}${row.version ? ` · ${row.version}` : ""}`,
				),
			);
		content.push(disclosure("Recent rehearsal activity", history));
	}
	list.replaceChildren(...content);
	if (hadFocus) find("acquisition-title").focus();
}
let lastPilots = "";
function pilotForm(title, fields, submit) {
	const form = create("form");
	for (const [name, label, type] of fields) {
		const input = create("input");
		input.name = name;
		input.type = type;
		input.required = true;
		if (type === "text") {
			input.pattern = "fixture-[a-z0-9-]{1,40}";
			input.maxLength = 48;
			input.placeholder = "fixture-reference";
		}
		if (type === "number") {
			input.min = "1";
			input.step = "1";
		}
		form.append(create("label", null, document.createTextNode(label), input));
	}
	const action = create("button", title);
	action.type = "submit";
	form.append(action);
	form.addEventListener("submit", async (event) => {
		event.preventDefault();
		const values = Object.fromEntries(new FormData(form));
		const result = await submit(values, action);
		if (result) form.reset();
	});
	return form;
}
const timestamp = (value) => new Date(value).getTime();
function renderPilots(pilots, executionBlocked) {
	const data = JSON.stringify([pilots, executionBlocked]);
	if (data === lastPilots) return;
	lastPilots = data;
	const list = find("pilot-list");
	const hadFocus = list.contains(document.activeElement);
	if (!find("pilot-quote").childElementCount) {
		find("pilot-quote").append(
			disclosure(
				"Record a synthetic quote",
				pilotForm(
					"Record fixture quote",
					[
						["quote", "Synthetic quote reference", "text"],
						["agreement", "Synthetic agreement reference", "text"],
						["total", "Test amount (USD cents)", "number"],
						["expires", "Quote expiry (local time)", "datetime-local"],
					],
					(row, button) =>
						mutate(
							{
								action: "pilot-quote",
								id: crypto.randomUUID(),
								quote: row.quote,
								agreement: row.agreement,
								totalCents: Number(row.total),
								expires: timestamp(row.expires),
							},
							"Fixture quote recorded.",
							button,
						),
				),
			),
		);
	}
	list.replaceChildren(
		...(pilots.length
			? pilots.map((pilot) => {
					const card = create(
						"article",
						null,
						create("h3", pilot.quote),
						labeledValues({
							"Fixture state": pilot.state,
							"Plan assignment": `${pilot.plan} · ${pilot.catalog}`,
							"Invoice reference": pilot.invoice ?? "Pending",
							"Payment status": `${pilot.payment}${pilot.overdue ? " · overdue" : ""}`,
							"Synthetic amount": `${pilot.received} / ${pilot.totalCents} USD cents recorded`,
							"Testing scope": pilot.authorized
								? "Authorized offline fixture"
								: "Held or unavailable",
							"Service expiry": time(pilot.ends),
							"Verification job": pilot.run ?? "Unused",
							"Meter outcome": pilot.meter?.outcome ?? "Unavailable",
							"Host meter":
								pilot.meter?.elapsed == null
									? "Unavailable"
									: `${seconds(pilot.meter.elapsed)} s`,
							"Retained evidence":
								pilot.retainedEvidenceBytes == null
									? "Unavailable"
									: `${pilot.retainedEvidenceBytes} bytes`,
							"Operator effort":
								pilot.operatorMinutes == null
									? "Unavailable"
									: `${pilot.operatorMinutes} min`,
						}),
					);
					const submit = (action, fields, element) =>
						mutate(
							{ action, id: pilot.id, ...fields },
							"Fixture pilot record updated.",
							element,
						);
					if (!pilot.invoice && pilot.state === "held")
						card.append(
							disclosure(
								"Record invoice reference",
								pilotForm(
									"Record fixture invoice",
									[
										["invoice", "Synthetic invoice reference", "text"],
										["due", "Due date (local time)", "datetime-local"],
									],
									(row, element) =>
										submit(
											"pilot-invoice",
											{ invoice: row.invoice, due: timestamp(row.due) },
											element,
										),
								),
							),
						);
					if (pilot.invoice && pilot.received < pilot.totalCents)
						card.append(
							disclosure(
								"Record simulated receipt",
								pilotForm(
									"Record fixture receipt",
									[
										["receipt", "Synthetic receipt reference", "text"],
										["amount", "Received fixture amount (USD cents)", "number"],
									],
									(row, element) =>
										submit(
											"pilot-payment",
											{
												invoice: pilot.invoice,
												receipt: row.receipt,
												cents: Number(row.amount),
											},
											element,
										),
								),
							),
						);
					if (!pilot.scope && pilot.state === "held")
						card.append(
							disclosure(
								"Record independent testing authorization",
								pilotForm(
									"Record fixture scope",
									[
										[
											"authorization",
											"Synthetic authorization reference",
											"text",
										],
										[
											"expires",
											"Authorization expiry (local time)",
											"datetime-local",
										],
									],
									(row, element) =>
										submit(
											"pilot-authorize",
											{
												authorization: row.authorization,
												expires: timestamp(row.expires),
												recipe: "fixture-navigation-and-image-v1",
												secretRef: null,
											},
											element,
										),
								),
							),
						);
					if (pilot.state === "held" && !pilot.ends)
						card.append(
							button(
								"Activate fixture rehearsal",
								() => {
									if (
										confirm(
											"Start this synthetic service window? No paid service or automatic renewal is enabled.",
										)
									)
										submit("pilot-activate", {});
								},
								pilot.payment !== "confirmed" || !pilot.authorized,
							),
						);
					if (pilot.state === "fixture-active" && !pilot.run)
						card.append(
							button(
								"Request offline pilot verification",
								() => {
									if (
										confirm(
											"Reserve one verification occurrence against the shared offline fixture budget?",
										)
									)
										submit("pilot-run", { key: crypto.randomUUID() });
								},
								executionBlocked,
							),
						);
					if (pilot.run) {
						card.append(
							button("Open pilot baseline evidence", () =>
								openAudit(pilot.run),
							),
						);
						if (
							pilot.state === "fixture-active" &&
							!pilot.closeout.runs.some((job) => job.mode === "corroborate")
						)
							card.append(
								button(
									"Corroborate baseline in a fresh fixture worker",
									() => {
										if (
											confirm(
												"Reserve one offline capture to corroborate the baseline candidate?",
											)
										)
											submit("pilot-corroborate", { key: crypto.randomUUID() });
									},
									executionBlocked || pilot.meter?.outcome !== "verified",
								),
							);
					}

					if (pilot.state !== "revoked")
						card.append(
							button("Revoke fixture scope", () => {
								if (
									confirm(
										"Revoke this fixture scope and stop its verification and viewer access?",
									)
								)
									submit("pilot-revoke", {});
							}),
						);
					card.append(
						disclosure(
							"Record operator effort",
							pilotForm(
								"Record fixture effort",
								[["minutes", "Observed operator effort (minutes)", "number"]],
								(row, element) =>
									submit(
										"pilot-effort",
										{ key: crypto.randomUUID(), minutes: Number(row.minutes) },
										element,
									),
							),
						),
					);
					return card;
				})
			: [line("No synthetic quotes recorded.")]),
	);
	if (hadFocus) find("pilot-title").focus();
}
async function loadSummary(manual = false) {
	if (activeRead) return;
	activeRead = true;
	if (manual) status("Loading workspace…");
	try {
		const view = await request("/api/workspace");
		const first = !signedIn;
		signedIn = true;
		find("workspace").hidden = false;
		find("sign-out").hidden = false;
		find("login").hidden = true;
		blocked = !!view.blocked;
		syncControls();
		find("run-blocked").textContent =
			view.blocked ??
			"Fixture requests available, subject to isolated preflight.";
		renderAcquisition(view.acquisition);
		renderPilots(view.pilots, !!view.blocked);
		const { budget, fixture } = view;
		const summary = JSON.stringify([budget, fixture]);
		if (summary !== lastSummary) {
			find("budget").replaceChildren(
				labeledValues({
					"Remaining today": `${seconds(budget.remainingMs)} s of ${seconds(budget.limitMs)} s host browser allowance`,
					"Settled / reserved": `${seconds(budget.settledMs)} s / ${seconds(budget.reservedMs)} s`,
					"UTC reset": time(budget.resetsAt),
				}),
			);
			find("run-scope").textContent =
				`${fixture.profile} · ${fixture.policy} · ${fixture.method} ${fixture.origin} inside guest · reserves ${seconds(fixture.reservedMs)} s · $0`;
			lastSummary = summary;
		}
		const prospects = JSON.stringify(view.prospects);
		if (prospects !== lastProspects) {
			renderProspects(view.prospects);
			lastProspects = prospects;
		}
		const jobs = JSON.stringify(view.jobs);
		if (jobs !== lastJobs) {
			const jobFocus = find("jobs").contains(document.activeElement);
			renderJobs(view.jobs);
			if (jobFocus) find("refresh").focus();
			if (!first && !manual && view.jobs[0]?.finished)
				status(`Fixture job updated · ${view.jobs[0].outcome}.`);
			lastJobs = jobs;
		}
		if (first || manual) status("Workspace ready.");
		if (first) {
			jobTimer = setInterval(() => {
				if (!pending && !document.hidden) loadSummary();
			}, 4000);
			const audit = new URLSearchParams(location.hash.slice(1)).get("audit");
			if (audit && /^[a-f0-9-]{36}$/.test(audit)) await openAudit(audit, false);
		}
	} catch (problem) {
		blocked = true;
		syncControls();
		if (signedIn) error(`Workspace data may be stale. ${problem.message}`);
		else if (find("login").hidden) {
			status("Workspace unavailable. Reload to retry.");
			error(problem.message);
		}
	} finally {
		activeRead = false;
	}
}
async function mutate(input, success, source = document.activeElement) {
	if (pending) return;
	pending = true;
	const acquisitionAction = find("acquisition").contains(source);
	const temporary = source instanceof HTMLButtonElement && !source.disabled;
	if (temporary) source.disabled = true;
	syncControls();
	status("Submitting fixture action…");
	error("");
	try {
		const result = await request("/api/action", input);
		if (input.action === "run") retryRun = undefined;
		await loadSummary();
		if (["review", "approve", "revoke"].includes(input.action) && selected)
			await openAudit(selected, true);
		status(success);
		return result;
	} catch (problem) {
		if (input.action === "run" && [400, 409].includes(problem.status))
			retryRun = undefined;
		error(problem.message);
		status("Action unavailable.");
	} finally {
		pending = false;
		if (temporary && source.isConnected) {
			source.disabled = false;
			if (document.activeElement === document.body) source.focus();
		}
		if (
			acquisitionAction &&
			!source?.isConnected &&
			document.activeElement === document.body
		)
			find("acquisition-title").focus();
		syncControls();
	}
}
function requestRun(repeat = null) {
	if (pending || blocked) return;
	if (retryRun && retryRun.repeat !== repeat) {
		error(
			"Retry the pending request for the same audit before requesting a different run.",
		);
		return;
	}
	if (
		!confirm(
			"Request the owned offline fixture check plan? This may reserve up to 710 host seconds from the shared daily allowance.",
		)
	)
		return;
	retryRun ??= { action: "run", key: crypto.randomUUID(), repeat };
	mutate(
		retryRun,
		"Fixture job request recorded. Monitor actual outcome in Fixture runs.",
	);
}
function renderFinding(view, item) {
	const details = create(
		"div",
		null,
		labeledValues({
			Target: item.target,
			State: item.state,
			Severity: item.severity,
			Confidence: item.confidence,
			Limit: item.limitation,
		}),
		disclosure(
			"Original and repeat assertions",
			create(
				"pre",
				pretty({ original: item.initial, repeat: item.repeat ?? null }),
			),
		),
	);
	const change = (decision, reason) => {
		if (
			confirm(
				`${decision} ${item.check} for ${item.target} on revision ${view.revision}?`,
			)
		)
			mutate(
				{
					action: "review",
					audit: view.audit,
					revision: view.revision,
					sequence: item.review?.sequence ?? 0,
					target: item.target,
					decision,
					reason,
				},
				"Finding review recorded.",
			);
	};
	const canDismiss = [
		"candidate",
		"reviewable",
		"intermittent",
		"observation",
	].includes(item.state);
	const reason = create("select");
	reason.setAttribute("aria-label", `Dismissal reason for ${item.target}`);
	for (const [value, label] of [
		["insufficient-corroboration", "Insufficient corroboration"],
		["expected-behavior", "Expected behavior"],
	]) {
		const option = create("option", label);
		option.value = value;
		reason.append(option);
	}
	reason.disabled = !canDismiss;
	const current = view.attempts.at(-1)?.finished;
	const actions = create(
		"div",
		null,
		button(
			"Confirm reproduced finding",
			() => change("confirm", "fixture-expectation-checked"),
			!current || item.state !== "reviewable",
		),
		reason,
		button(
			"Dismiss",
			() => change("dismiss", reason.value),
			!current || !canDismiss,
		),
		button(
			"Revoke finding approval",
			() => change("revoke", "evidence-corrected"),
			item.state !== "confirmed",
		),
	);
	actions.className = "actions";
	return create("article", null, create("h4", item.check), details, actions);
}
function reportDraft(audit, holder) {
	const checkbox = create("input");
	checkbox.type = "checkbox";
	const label = create(
		"label",
		null,
		checkbox,
		document.createTextNode(
			" Allow Markdown and JSON exports for this snapshot",
		),
	);
	const preview = button("Prepare draft", async () => {
		if (pending) return;
		const exports = checkbox.checked;
		pending = true;
		syncControls();
		preview.disabled = true;
		holder.replaceChildren(line("Preparing reviewed projection…"));
		try {
			const record = await request("/api/action", {
				action: "draft",
				audit,
				exports,
			});
			if (audit !== selected) return;
			const { draft, digest } = record;
			const display = create(
				"article",
				null,
				create("h4", "Draft · awaiting approval"),
				labeledValues({
					Revision: String(draft.revision),
					Digest: digest,
					Scope: draft.scope,
					Expiry: time(draft.expiresAt),
					"Confirmed issues": String(draft.issues.length),
					"Exports approved on acceptance": exports ? "Yes" : "No",
				}),
				disclosure("Exact snapshot content", create("pre", pretty(draft))),
				button("Approve exact draft", () => {
					if (
						confirm(
							`Approve fixture report revision ${draft.revision}${exports ? " and its Markdown and JSON exports" : " for local preview"}?`,
						)
					)
						mutate(
							{
								action: "approve",
								audit,
								exports,
								revision: draft.revision,
								digest,
							},
							"Exact report snapshot approved.",
						);
				}),
			);
			holder.replaceChildren(display);
		} catch (problem) {
			holder.replaceChildren(line(problem.message));
		} finally {
			pending = false;
			preview.disabled = false;
			syncControls();
		}
	});
	checkbox.addEventListener("change", () => holder.replaceChildren());
	return create("div", null, label, preview);
}
function renderAudit(view) {
	const review = create(
		"div",
		null,
		...view.findings.map((item) => renderFinding(view, item)),
	);
	review.className = "stack";
	const attempts = view.attempts.map((item, index) =>
		disclosure(
			`Attempt ${item.revision} · ${item.outcome ?? "Pending"}`,
			create(
				"div",
				null,
				labeledValues({
					Attempt: item.id,
					Started: time(item.started),
					Finished: time(item.finished),
					Diagnostic: item.diagnostic ?? "None recorded",
				}),
				create(
					"pre",
					pretty({
						evidence: view.artifacts[index],
						coverage: view.coverage[index],
					}),
				),
			),
		),
	);
	const reports = view.reports.map((item) =>
		create(
			"article",
			null,
			create(
				"h4",
				item.available ? "Approved local snapshot" : "Snapshot unavailable",
			),
			line(item.id),
			...(item.available
				? [
						line(
							`Expires ${time(item.expires)}. Saved copies remain after revocation.`,
						),
						link("Open approved preview", `/report/${item.id}/html`),
						...(item.exports
							? [
									line("Approved issue packet"),
									create(
										"ul",
										null,
										create(
											"li",
											null,
											link("Download Markdown", `/report/${item.id}/markdown`),
										),
										create(
											"li",
											null,
											link("Download JSON", `/report/${item.id}/json`),
										),
									),
								]
							: [line("Exports require explicit approval.")]),
						...pilotCloseoutControls(view, item),
						button("Revoke snapshot", () => {
							if (confirm(`Revoke access and exports for snapshot ${item.id}?`))
								mutate(
									{ action: "revoke", report: item.id },
									"Snapshot revoked.",
								);
						}),
					]
				: []),
		),
	);
	const draft = create("div");
	find("audit").replaceChildren(
		line(`Audit ${view.audit} · revision ${view.revision}`),
		...attempts,
		button(
			"Request independent repeat",
			() => requestRun(view.audit),
			!view.repeat || blocked,
		),
		review,
		disclosure("Review history", create("pre", pretty(view.reviews))),
		create("h3", "Local report"),
		reportDraft(view.audit, draft),
		draft,
		...reports,
	);
	const expires = Math.min(
		...view.artifacts.filter(Boolean).map((item) => item.manifest.expiresAt),
	);
	clearTimeout(auditTimer);
	if (Number.isFinite(expires))
		auditTimer = setTimeout(
			() => openAudit(view.audit, false),
			Math.max(0, expires - Date.now()),
		);
}
function pilotCloseoutControls(view, item) {
	const pilot = view.pilot;
	if (!pilot) return [];
	const panel = create("section");
	const output = create("div");
	output.setAttribute("aria-live", "polite");
	if (pilot.active) {
		for (const target of item.targets) {
			for (const build of ["before", "fixed"]) {
				panel.append(
					button(
						`Retest ${target} on the ${build} fixture build`,
						() => {
							if (
								!confirm(
									"Run the approved assertion in a fresh offline fixture worker?",
								)
							)
								return;
							mutate(
								{
									action: "pilot-retest",
									id: pilot.id,
									key: crypto.randomUUID(),
									report: item.id,
									digest: item.digest,
									target,
									build,
								},
								"Independent retest queued.",
							);
						},
						blocked,
					),
				);
			}
		}
	}
	if (!pilot.closedReport) {
		panel.append(
			button("Review pilot closeout", async () => {
				const draft = await mutate(
					{ action: "pilot-close-draft", id: pilot.id, report: item.id },
					"Review the closeout before confirming.",
				);
				if (!draft) return;
				output.replaceChildren(
					line(draft.content.agreedCoverage),
					line(draft.content.limitations),
					...draft.content.issues.map((finding) =>
						line(`${finding.target} · ${finding.status}`),
					),
					disclosure(
						"Coverage and retest lineage",
						create("pre", pretty(draft.content)),
					),
					button("Confirm closeout and revoke pilot access", async () => {
						if (
							!confirm(
								"Close this fixture pilot and revoke its viewer and execution access?",
							)
						)
							return;
						const closed = await mutate(
							{
								action: "pilot-close",
								id: pilot.id,
								report: item.id,
								digest: draft.digest,
							},
							"Pilot closed and access revoked.",
						);
						if (closed) await openAudit(view.audit, true);
					}),
				);
			}),
		);
	} else if (item.exports && pilot.closedReport === item.id) {
		panel.append(line("Saved copies remain after revocation."));
		for (const format of ["markdown", "json"]) {
			panel.append(
				button(
					`Download closeout ${format === "json" ? "JSON" : "Markdown"}`,
					async () => {
						const result = await mutate(
							{ action: "pilot-close-export", id: pilot.id, format },
							"Closeout export prepared.",
						);
						if (!result) return;
						const href = URL.createObjectURL(
							new Blob([result.body], { type: "text/plain;charset=utf-8" }),
						);
						const download = create("a");
						download.href = href;
						download.download = `fixture-closeout-${pilot.id}.${format === "json" ? "json" : "md"}`;
						download.click();
						setTimeout(() => URL.revokeObjectURL(href), 1000);
					},
				),
			);
		}
	}
	panel.append(output);
	return [disclosure("Pilot retest and closeout", panel)];
}
async function openAudit(audit, focus = true) {
	selected = audit;
	clearTimeout(auditTimer);
	history.replaceState(null, "", `/#audit=${audit}`);
	find("audit").replaceChildren(line("Loading scoped evidence…"));
	if (focus) find("review-title").focus();
	try {
		const view = await request(`/api/audit/${audit}`);
		if (selected === audit) renderAudit(view);
	} catch (problem) {
		if (selected === audit)
			find("audit").replaceChildren(line(problem.message));
	}
}

find("login-form").addEventListener("submit", async (event) => {
	event.preventDefault();
	if (pending) return;
	pending = true;
	status("Signing in…");
	error("");
	try {
		await request("/api/login", { token: find("token").value.trim() });
		find("login-form").reset();
		await loadSummary(true);
		if (signedIn) find("main").focus();
	} catch (problem) {
		error(problem.message);
		status("Sign-in failed.");
	} finally {
		pending = false;
		syncControls();
	}
});
find("sign-out").addEventListener("click", async () => {
	if (pending) return;
	try {
		await request("/api/logout", {});
		history.replaceState(null, "", "/");
		signedOut();
		error("");
	} catch (problem) {
		error(problem.message);
	}
});
find("prospect-form").addEventListener("submit", (event) => {
	event.preventDefault();
	try {
		mutate(
			{ action: "import", rows: JSON.parse(find("rows").value) },
			"Synthetic sources imported.",
		);
	} catch {
		error("Enter a valid JSON array of synthetic source rows.");
		find("rows").focus();
	}
});
find("sample").addEventListener("click", () => {
	find("rows").value = pretty([
		{
			company: "Synthetic Studio",
			url: "https://FIXTURE.invalid:443/#sample",
			cohort: "synthetic",
			source: { id: "manual-one", kind: "manual-fixture" },
			factors: [4, null, 3, 4, 3, 2],
		},
		{
			company: "Synthetic Studio",
			url: "https://fixture.invalid/",
			cohort: "synthetic",
			source: { id: "manual-two", kind: "manual-fixture" },
			factors: [null, null, null, null, null, null],
		},
	]);
	find("rows").focus();
});
find("run").addEventListener("click", () => requestRun());
find("refresh").addEventListener("click", async () => {
	error("");
	if (selected) await openAudit(selected, false);
	await loadSummary(true);
});
loadSummary();
