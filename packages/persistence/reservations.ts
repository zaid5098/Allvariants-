import type { DatabaseSync } from "node:sqlite";
import type { Worker } from "../domain/execution.js";

// Atomic across local processes. An interrupted supervisor leaves the full reservation charged.
export function metered(
	db: DatabaseSync,
	worker: Worker,
	dailyMs: number,
): Worker {
	if (!Number.isSafeInteger(dailyMs) || dailyMs <= 0)
		throw Error("Invalid allowance");
	db.exec(`PRAGMA busy_timeout=2000;
 CREATE TABLE IF NOT EXISTS fixture_usage(
 id TEXT PRIMARY KEY, day INTEGER NOT NULL, reserved INTEGER NOT NULL CHECK(reserved>0),
 elapsed INTEGER CHECK(elapsed>=0), outcome TEXT
 ) STRICT;
 CREATE INDEX IF NOT EXISTS usage_day ON fixture_usage(day);`);
	const reserve = db.prepare(`INSERT INTO fixture_usage(id,day,reserved)
 SELECT ?,?,? WHERE (SELECT coalesce(sum(coalesce(elapsed,reserved)),0) FROM fixture_usage WHERE day=?) + ? <= ?
 ON CONFLICT(id) DO NOTHING`);
	const settle = db.prepare(
		"UPDATE fixture_usage SET elapsed=?,outcome=? WHERE id=? AND elapsed IS NULL",
	);
	return async (scope, signal) => {
		const day = Math.floor(Date.now() / 86400000);
		const ms = scope.budget.wallMs;
		if (!reserve.run(scope.id, day, ms, day, ms, dailyMs).changes)
			return "exhausted";
		const start = performance.now();
		let outcome = "containment-failed";
		try {
			if (signal.aborted || Date.now() >= scope.expiresAt) {
				outcome = signal.aborted ? signal.reason : "expired";
				return "containment-failed";
			}
			const result = await worker(scope, signal);
			outcome = signal.aborted
				? signal.reason
				: Date.now() >= scope.expiresAt
					? "expired"
					: performance.now() - start >= ms
						? "timeout"
						: result;
			return result;
		} finally {
			const elapsed = Math.ceil(performance.now() - start);
			settle.run(elapsed, outcome, scope.id);
		}
	};
}
