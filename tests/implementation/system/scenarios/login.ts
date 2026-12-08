import { coreTestIds } from "../../../../src/core/testIds";
import type { App } from "../steps/browser";
import { waitForTestId } from "../steps/browser";
import { login } from "../steps/login";

/** App öffnen, anmelden, Tab-Leiste sichtbar. */
export async function loginScenario(app: App): Promise<void> {
	await login(app);
	await waitForTestId(app, coreTestIds.tabBar);
}
