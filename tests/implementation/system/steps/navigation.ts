import { expect } from "vitest";
import { coreTestIds } from "../../../../src/core/testIds";
import { attribute, click, pause, waitForTestId, type App } from "./browser";

/** Wählt den Tab einer Hauptansicht. */
export async function openTab(app: App, ownerId: string, name: string): Promise<void> {
	await click(app, coreTestIds.navTab(ownerId, name));
}

/** Wählt einen Eintrag der Sidebar. */
export async function openSidebarEntry(app: App, slot: string, ownerId: string, name: string): Promise<void> {
	await click(app, coreTestIds.sidebarItem(slot, ownerId, name));
}

/** Lädt die Seite neu und wartet auf die Tab-Leiste. */
export async function reload(app: App): Promise<void> {
	await app.driver.navigate().refresh();
	await pause(app);
	await waitForTestId(app, coreTestIds.tabBar);
}

/** Prüft, dass der Tab gewählt ist (`aria-selected="true"`). */
export async function expectTabSelected(app: App, ownerId: string, name: string): Promise<void> {
	const testId = coreTestIds.navTab(ownerId, name);
	await waitUntilAttribute(app, testId, "aria-selected", "true");
	expect(await attribute(app, testId, "aria-selected")).toBe("true");
}

/** Prüft, dass der Sidebar-Eintrag gewählt ist (`aria-current="page"`). */
export async function expectSidebarEntrySelected(app: App, slot: string, ownerId: string, name: string): Promise<void> {
	const testId = coreTestIds.sidebarItem(slot, ownerId, name);
	await waitUntilAttribute(app, testId, "aria-current", "page");
	expect(await attribute(app, testId, "aria-current")).toBe("page");
}

/** Gibt der App Zeit, den Zustand zu erreichen; scheitert sonst im `expect` mit Ist-Wert. */
async function waitUntilAttribute(app: App, testId: string, name: string, value: string): Promise<void> {
	await waitForTestId(app, testId);
	await app.driver
		.wait(async () => (await attribute(app, testId, name)) === value, app.settings.waitSeconds * 1000)
		.catch(() => undefined);
}
