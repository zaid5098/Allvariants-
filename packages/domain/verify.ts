import { type Fixture, fixture } from "../contracts/fixture.js";
export interface FixtureStore {
	initialize(seed: Fixture): Promise<void>;
	contains(
		ids: Pick<Fixture, "tenantId" | "projectId" | "propertyId">,
	): Promise<boolean>;
}
export async function verify(store: FixtureStore, input: unknown) {
	const seed = fixture.parse(input);
	await store.initialize(seed);
	if (!(await store.contains(seed))) throw new Error("Fixture mismatch");
}
