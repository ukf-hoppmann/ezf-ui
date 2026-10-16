import { describe, expect, it } from "vitest";
import { ConnectionSimulation } from "../../../../../src/app/dev/connectionSimulation/ConnectionSimulation";
import { DialogDemo } from "../../../../../src/app/dev/DialogDemo";
import { devRoutes } from "../../../../../src/app/dev/devRoutes";

describe("devRoutes", () => {
	it("offers the dialog demo at /dev/core/dialogs and the connection simulation at /dev/core/connection in development mode", () => {
		expect(devRoutes).toEqual([
			expect.objectContaining({ ownerId: "core", name: "dialogs" }),
			expect.objectContaining({ ownerId: "core", name: "connection" }),
		]);
	});

	it("loads the dialog demo as the default export of the page", async () => {
		const [route] = devRoutes;

		const page = await route!.load();

		expect(page.default).toBe(DialogDemo);
	});

	it("loads the connection simulation as the default export of the page", async () => {
		const route = devRoutes.find(({ name }) => name === "connection");

		const page = await route!.load();

		expect(page.default).toBe(ConnectionSimulation);
	});
});
