import { fixtureScope, type Scope } from "../contracts/scope.js";

export type Outcome =
	| "verified"
	| "denied"
	| "busy"
	| "exhausted"
	| "expired"
	| "cancelled"
	| "timeout"
	| "containment-failed";
export type Worker = (
	scope: Readonly<Scope>,
	signal: AbortSignal,
) => Promise<
	"verified" | "busy" | "containment-failed" | "timeout" | "exhausted"
>;

// One grant covers one page, its probes and the gated action. Never refund a dispatched attempt.
export class FixtureSupervisor {
	private active = false;
	private readonly spent = new Set<string>();
	constructor(private readonly worker: Worker) {}
	async execute(input: unknown, cancellation: AbortSignal): Promise<Outcome> {
		const parsed = fixtureScope.safeParse(input);
		if (!parsed.success) return "denied";
		const scope = Object.freeze(parsed.data);
		Object.freeze(scope.budget);
		const now = Date.now();
		if (scope.issuedAt > now || scope.expiresAt - scope.issuedAt > 720000)
			return "denied";
		if (scope.expiresAt <= now) return "expired";
		if (cancellation.aborted) return "cancelled";
		if (this.active) return "busy";
		if (this.spent.has(scope.id)) return "exhausted";
		this.active = true;
		this.spent.add(scope.id);
		const stop = new AbortController();
		const start = performance.now();
		const remaining = scope.expiresAt - now;
		const revoke = () => stop.abort("cancelled");
		cancellation.addEventListener("abort", revoke, { once: true });
		const timer = setTimeout(
			() =>
				stop.abort(remaining <= scope.budget.wallMs ? "expired" : "timeout"),
			Math.min(remaining, scope.budget.wallMs),
		);
		const expiry = setInterval(() => {
			if (Date.now() >= scope.expiresAt) stop.abort("expired");
		}, 250);
		try {
			const result = await this.worker(scope, stop.signal).catch(
				() => "containment-failed" as const,
			);
			if (stop.signal.aborted) return stop.signal.reason;
			if (Date.now() >= scope.expiresAt) return "expired";
			if (performance.now() - start >= scope.budget.wallMs) return "timeout";
			return result;
		} catch {
			return "containment-failed";
		} finally {
			clearTimeout(timer);
			clearInterval(expiry);
			cancellation.removeEventListener("abort", revoke);
			this.active = false;
		}
	}
}
