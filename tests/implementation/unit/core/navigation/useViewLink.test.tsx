import { renderHook } from "@testing-library/react";
import type { ReactNode } from "react";
import { MemoryRouter } from "react-router";
import { describe, expect, it } from "vitest";
import { PluginRegistryProvider, useViewLink } from "../../../../../src/core";
import type { ActivePlugin } from "../../../../../src/core/plugins/types";
import { activePlugin, fakeRegistry } from "../../../../helpers/fakePlugins";

const patient: ActivePlugin = activePlugin("patient", { contextParameters: ["piz"] });
const ward: ActivePlugin = activePlugin("ward", { contextParameters: ["ward"] });

function renderLink(location: string, ...active: ActivePlugin[]) {
	const registry = fakeRegistry(active);
	const wrapper = ({ children }: { children: ReactNode }) => (
		<PluginRegistryProvider registry={registry}>
			<MemoryRouter initialEntries={[location]}>{children}</MemoryRouter>
		</PluginRegistryProvider>
	);
	return renderHook(() => useViewLink(), { wrapper }).result.current;
}

describe("useViewLink", () => {
	it("builds the path of a view and carries the context parameters of the current address", () => {
		const link = renderLink("/patient/overview?piz=7&ward=2&formId=3", patient, ward);

		expect(link({ ownerId: "visit", name: "list" })).toBe("/visit/list?piz=7&ward=2");
	});

	it("builds the path of a sidebar entry with its host", () => {
		const link = renderLink("/patient/overview?piz=7", patient);

		expect(link({ ownerId: "visit", name: "list", host: { ownerId: "patient", name: "hub" } })).toBe("/patient/hub/visit/list?piz=7");
	});

	it("leads to the current view when no target is given, and drops the view parameters", () => {
		const link = renderLink("/patient/hub/visit/list?piz=7&formId=3", patient);

		expect(link()).toBe("/patient/hub/visit/list?piz=7");
	});

	it("sets a context parameter, replacing the current one", () => {
		const link = renderLink("/patient/overview?piz=7&ward=2", patient, ward);

		expect(link({ ownerId: "patient", name: "overview" }, { piz: "9" })).toBe("/patient/overview?ward=2&piz=9");
		expect(link(undefined, { piz: "9" })).toBe("/patient/overview?ward=2&piz=9");
	});

	it("removes a context parameter with undefined", () => {
		const link = renderLink("/patient/overview?piz=7&ward=2", patient, ward);

		expect(link({ ownerId: "patient", name: "overview" }, { piz: undefined })).toBe("/patient/overview?ward=2");
	});

	it("throws for a context parameter that no active plugin declares", () => {
		const link = renderLink("/patient/overview?piz=7", patient);

		expect(() => link({ ownerId: "patient", name: "overview" }, { pzi: "1" })).toThrow("context parameter 'pzi' is not declared by an active plugin");
		expect(() => link({ ownerId: "patient", name: "overview" }, { ward: "1" })).toThrow("context parameter 'ward' is not declared by an active plugin");
	});

	it("appends view parameters after the context parameters", () => {
		const link = renderLink("/patient/overview?piz=7&formId=3", patient);

		expect(link({ ownerId: "visit", name: "list" }, undefined, { edit: "1" })).toBe("/visit/list?piz=7&edit=1");
		expect(link({ ownerId: "visit", name: "list" }, { piz: "9" }, { edit: "1" })).toBe("/visit/list?piz=9&edit=1");
	});

	it("appends view parameters to the current page when no target is given, dropping the current ones", () => {
		const link = renderLink("/patient/overview?piz=7&formId=3", patient);

		expect(link(undefined, undefined, { edit: "1" })).toBe("/patient/overview?piz=7&edit=1");
	});

	it("throws for a view parameter named like a context parameter", () => {
		const link = renderLink("/patient/overview?piz=7", patient);

		expect(() => link(undefined, undefined, { piz: "1" })).toThrow("view parameter 'piz' is a context parameter");
	});

	it("needs a registry above it", () => {
		const wrapper = ({ children }: { children: ReactNode }) => <MemoryRouter>{children}</MemoryRouter>;

		expect(() => renderHook(() => useViewLink(), { wrapper })).toThrow("usePluginRegistry must be used inside a PluginRegistryProvider");
	});
});
