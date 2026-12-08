import { expect } from "vitest";
import { processBuilderTestIds } from "../../../../src/plugins/process-builder/testIds";
import type { App } from "../steps/browser";
import { waitForTestId } from "../steps/browser";
import { login } from "../steps/login";
import { expectSidebarEntrySelected, expectTabSelected, openSidebarEntry, openTab, reload } from "../steps/navigation";

/** Tab „Prozesse“, Sidebar-Eintrag „Builder“, Neuladen: Ansicht unverändert. */
export async function navigationReloadScenario(app: App): Promise<void> {
	await login(app);
	await openTab(app, "process-manager", "processes");
	await openSidebarEntry(app, "process-manager.processes", "process-builder", "editor");
	await waitForTestId(app, processBuilderTestIds.editorPage);
	const addressBefore = await app.driver.getCurrentUrl();

	await reload(app);

	expect(await app.driver.getCurrentUrl()).toBe(addressBefore);
	await expectTabSelected(app, "process-manager", "processes");
	await expectSidebarEntrySelected(app, "process-manager.processes", "process-builder", "editor");
	await waitForTestId(app, processBuilderTestIds.editorPage);
}
