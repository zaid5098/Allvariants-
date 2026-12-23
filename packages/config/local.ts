import { z } from "zod";

const disabled = z.literal("disabled");
const zero = z.literal("0");
const local = z.object({
	APP_ENV: z.literal("local"),
	APP_ORIGIN: z.literal("http://127.0.0.1"),
	DB_MODE: z.literal("memory"),
	ARTIFACT_MODE: disabled,
	RUNNER_MODE: disabled,
	POLICY_VERSION: z.literal("deny-v1"),
	FIXTURE_SCOPE: z.literal("synthetic-v1"),
	EXECUTION_ENABLED: z.literal("false"),
	AI_ENABLED: z.literal("false"),
	MAX_CONCURRENCY: zero,
	GLOBAL_DAILY_BROWSER_SECONDS: zero,
	GLOBAL_MONTHLY_COST_MICROUSD: zero,
	IDENTITY_ISSUER: z.literal(""),
	IDENTITY_AUDIENCE: z.literal(""),
	EMAIL_MODE: disabled,
});
export function config(env: unknown) {
	const parsed = local.safeParse(env);
	if (!parsed.success) throw new Error("Invalid fixture configuration");
	return parsed.data;
}
