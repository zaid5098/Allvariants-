import { z } from "zod";
export const runnerConfig = z.object({
	APP_ENV: z.literal("local"),
	FIXTURE_SCOPE: z.literal("synthetic-v1"),
	RUNNER_MODE: z.literal("offline-qemu"),
	POLICY_VERSION: z.literal("i02-v1"),
	EXECUTION_ENABLED: z.literal("true"),
	AI_ENABLED: z.literal("false"),
	GLOBAL_MONTHLY_COST_MICROUSD: z.literal("0"),
	GLOBAL_DAILY_BROWSER_SECONDS: z.literal("3600"),
	MAX_CONCURRENCY: z.literal("1"),
	EMAIL_MODE: z.literal("disabled"),
	ARTIFACT_MODE: z.literal("disabled"),
});
