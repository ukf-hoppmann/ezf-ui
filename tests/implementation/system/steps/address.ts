import { expect } from "vitest";
import type { App } from "./browser";

/** Der Wert des Parameters in der Adresse der Seite, oder `null`. */
export async function addressParameter(app: App, name: string): Promise<string | null> {
	return new URL(await app.driver.getCurrentUrl()).searchParams.get(name);
}

/** Prüft, dass die Adresse den Parameter mit diesem Wert trägt (Wartezeit `waitSeconds`). */
export async function expectAddressParameter(app: App, name: string, value: string): Promise<void> {
	await app.driver.wait(async () => (await addressParameter(app, name)) === value, app.settings.waitSeconds * 1000).catch(() => undefined);
	expect(await addressParameter(app, name)).toBe(value);
}

/** Prüft, dass die Adresse `piz` mit diesem Wert trägt: der Patient ist gewählt. */
export async function expectAddressPiz(app: App, piz: string): Promise<void> {
	await expectAddressParameter(app, "piz", piz);
}
