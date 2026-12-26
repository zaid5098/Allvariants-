import { createHash } from "node:crypto";
import type { DatabaseSync } from "node:sqlite";
import { approvedReport, reportProjection } from "../contracts/report.js";
import {
	evidenceRetentionMs,
	evidenceStore,
	type Owner,
	requireId,
} from "./evidence.js";

const hash = (text: string) => createHash("sha256").update(text).digest("hex");
type Audit = ReturnType<ReturnType<typeof evidenceStore>["read"]>;

function projection(view: Audit, exportsAllowed: boolean) {
	const latest = view.attempts.at(-1);
	if (!latest?.finished || !latest.outcome) throw Error("Audit unfinished");
	const current = view.coverage.at(-1);
	const items = current
		? [...current.map.pages, ...current.assets, ...current.layout]
		: [];
	const count = (state: string) =>
		items.filter((item) => item.state === state).length;
	const issues = view.findings
		.filter((item) => item.state === "confirmed")
		.map((finding) => {
			const nav = finding.target === "/missing";
			if (!nav && finding.target !== "/missing-image")
				throw Error("Unsupported finding");
			const assertion = finding.initial?.observed;
			const code = nav && Array.isArray(assertion) ? assertion[0] : 404;
			if (code !== 404 && code !== 410) throw Error("Unsupported response");
			return {
				issueId: `i03-v1-${finding.check}`,
				check: finding.check,
				checkVersion: finding.checkVersion,
				target: finding.target,
				title: nav
					? `Fixture details link returns ${code}`
					: "Required fixture image fails to load",
				expected: nav
					? "Approved details route returns HTTP 200."
					: "Required image loads and has a positive natural width.",
				observed: nav
					? `Approved details route returned HTTP ${code} in both attempts.`
					: "The image returned HTTP 404 and failed to load in both attempts.",
				journey: nav
					? "Read fixture details."
					: "View the required fixture image.",
				impact: nav
					? "The sampled link cannot reach its intended fixture page."
					: "The required image is unavailable on the sampled fixture.",
				suggestedAction: nav
					? "Verify the approved fixture destination and its response."
					: "Verify the fixture asset path and the image response.",
				reproduction: [
					"Open the synthetic fixture in the approved offline desktop runner.",
					nav
						? "Observe the read-only request for the details link."
						: "Observe the required image load and response.",
				],
				acceptance: [
					nav
						? "The approved details route returns HTTP 200."
						: "The required image returns HTTP 200 and has positive natural width.",
					"Verify the result in a fresh authorized fixture attempt.",
				],
				severity: finding.severity,
				confidence: finding.confidence,
				state: "confirmed",
				environment: {
					fixture: "i03-v1",
					browser: "Chromium Headless Shell 156.0.8078.79",
					viewport: [800, 600],
				},
				attempts: finding.attemptRefs,
				evidence: finding.evidenceRefs,
				observedAt: latest.finished,
				reviewSequence: finding.review?.sequence,
				reviewedAt: finding.review?.reviewed,
			};
		});
	const manifests = view.artifacts.flatMap((item) =>
		item ? [item.manifest] : [],
	);
	return reportProjection.parse({
		schemaVersion: 1,
		templateVersion: 1,
		label: "Synthetic fixture report",
		audit: view.audit,
		revision: view.revision,
		exportsAllowed,
		outcome: latest.outcome,
		observedAt: latest.finished,
		expiresAt: Math.min(
			latest.finished + evidenceRetentionMs,
			...manifests.map((item) => item.expiresAt),
		),
		scope:
			"Fixed offline synthetic desktop fixture. Read-only navigation and image observations.",
		coverage: {
			passed: count("pass"),
			blocked:
				count("blocked") +
				(latest.outcome === "denied" || latest.outcome === "expired" ? 1 : 0),
			inconclusive:
				count("inconclusive") +
				(latest.outcome !== "verified" &&
				latest.outcome !== "denied" &&
				latest.outcome !== "expired"
					? 1
					: 0),
			skipped: (current?.map.skipped.length ?? 0) + count("not-applicable"),
			observations: view.findings.filter((item) => item.state === "observation")
				.length,
			unconfirmed:
				count("candidate") -
				view.findings.filter(
					(item) =>
						(view.revision === 2 ? item.repeat : item.initial)?.state ===
							"candidate" &&
						["confirmed", "observation", "rejected", "superseded"].includes(
							item.state,
						),
				).length,
		},
		sourceEvidence: manifests.map((item) => item.sha256),
		sourceRevision: hash(JSON.stringify([view.revision, view.reviews])),
		issues,
		limitations: [
			"Synthetic desktop scope only. No live website or application-wide claim.",
			"Root cause and commercial impact are unknown.",
			"Screenshots and raw artifacts are excluded.",
		],
	});
}

export function reports(db: DatabaseSync, owner: Owner, clock = Date.now) {
	const keys = [owner.tenantId, owner.projectId, owner.propertyId] as const;
	const evidence = evidenceStore(db, owner, clock);
	db.exec(`CREATE TABLE IF NOT EXISTS i05_report (
 tenant TEXT NOT NULL,project TEXT NOT NULL,property TEXT NOT NULL,id TEXT NOT NULL,
 audit TEXT NOT NULL,body TEXT NOT NULL,digest TEXT NOT NULL,actor TEXT NOT NULL,
 PRIMARY KEY(tenant,project,property,id)
 ) STRICT;
 CREATE TRIGGER IF NOT EXISTS i05_report_immutable BEFORE UPDATE ON i05_report
 BEGIN SELECT raise(ABORT,'Immutable report'); END;
 CREATE TABLE IF NOT EXISTS i05_revocation (
 tenant TEXT NOT NULL,project TEXT NOT NULL,property TEXT NOT NULL,id TEXT NOT NULL,
 actor TEXT NOT NULL,revoked INTEGER NOT NULL,PRIMARY KEY(tenant,project,property,id),
 FOREIGN KEY(tenant,project,property,id) REFERENCES i05_report(tenant,project,property,id)
 ) STRICT;`);
	function operator(actor: string) {
		if (!/^local-operator-\d{1,10}$/.test(actor))
			throw Error("Operator required");
	}
	function content(view: Audit, exportsAllowed: boolean) {
		const value = projection(view, exportsAllowed);
		if (clock() >= value.expiresAt) throw Error("Report expired");
		return value;
	}
	const lookup = (id: string) =>
		db
			.prepare(
				"SELECT audit,body,digest FROM i05_report WHERE tenant=? AND project=? AND property=? AND id=?",
			)
			.get(...keys, id);
	function withApproved<T>(
		id: string,
		exporting: boolean,
		use: (report: ReturnType<typeof approvedReport.parse>) => T,
	) {
		requireId(id);
		const index = lookup(id);
		if (typeof index?.audit !== "string") throw Error("Report unavailable");
		return evidence.withRead(index.audit, (view) => {
			const row = lookup(id);
			if (
				!row ||
				row.audit !== view.audit ||
				typeof row.body !== "string" ||
				hash(row.body) !== row.digest ||
				db
					.prepare(
						"SELECT 1 FROM i05_revocation WHERE tenant=? AND project=? AND property=? AND id=?",
					)
					.get(...keys, id)
			)
				throw Error("Report unavailable");
			const stored = approvedReport.parse(JSON.parse(row.body));
			if (
				stored.id !== id ||
				stored.content.audit !== view.audit ||
				hash(JSON.stringify(stored.content)) !== stored.contentDigest ||
				hash(JSON.stringify(content(view, stored.content.exportsAllowed))) !==
					stored.contentDigest ||
				(exporting && !stored.content.exportsAllowed)
			)
				throw Error("Report unavailable");
			return use(stored);
		});
	}
	return {
		ids(audit: string) {
			requireId(audit);
			return db
				.prepare(
					"SELECT id FROM i05_report WHERE tenant=? AND project=? AND property=? AND audit=? ORDER BY rowid DESC LIMIT 50",
				)
				.all(...keys, audit)
				.map((row) => String(row.id));
		},
		draft(audit: string, exportsAllowed: boolean) {
			return evidence.withRead(audit, (view) => {
				const draft = content(view, exportsAllowed);
				return { draft, digest: hash(JSON.stringify(draft)) };
			});
		},
		approve(
			id: string,
			audit: string,
			revision: number,
			digest: string,
			exportsAllowed: boolean,
			actor: string,
		) {
			requireId(id);
			operator(actor);
			return evidence.withRead(audit, (view) => {
				const approved = content(view, exportsAllowed);
				const contentDigest = hash(JSON.stringify(approved));
				if (revision !== approved.revision || digest !== contentDigest)
					throw Error("Draft changed");
				const prior = lookup(id);
				if (prior) {
					if (
						prior.audit !== audit ||
						typeof prior.body !== "string" ||
						hash(prior.body) !== prior.digest
					)
						throw Error("Approval key conflict");
					const existing = approvedReport.parse(JSON.parse(prior.body));
					if (
						existing.id !== id ||
						existing.contentDigest !== contentDigest ||
						hash(JSON.stringify(existing.content)) !== contentDigest ||
						db
							.prepare(
								"SELECT 1 FROM i05_revocation WHERE tenant=? AND project=? AND property=? AND id=?",
							)
							.get(...keys, id)
					)
						throw Error("Approval key conflict");
					return existing;
				}
				const record = approvedReport.parse({
					id,
					approvedAt: clock(),
					contentDigest,
					content: approved,
				});
				const body = JSON.stringify(record);
				db.prepare("INSERT INTO i05_report VALUES(?,?,?,?,?,?,?,?)").run(
					...keys,
					id,
					audit,
					body,
					hash(body),
					actor,
				);
				return record;
			});
		},
		withApproved,
		read(id: string, exporting: boolean) {
			return withApproved(id, exporting, (record) => record);
		},
		revoke(id: string, actor: string) {
			requireId(id);
			operator(actor);
			if (!lookup(id)) return false;
			db.prepare(`INSERT INTO i05_revocation SELECT tenant,project,property,id,?,? FROM i05_report
    WHERE tenant=? AND project=? AND property=? AND id=? ON CONFLICT DO NOTHING`).run(
				actor,
				clock(),
				...keys,
				id,
			);
			return true;
		},
	};
}
