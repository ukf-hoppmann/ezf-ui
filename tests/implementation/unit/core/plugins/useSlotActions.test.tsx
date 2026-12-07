import { renderHook } from "@testing-library/react";
import type { ReactNode } from "react";
import { describe, expect, it } from "vitest";
import { PluginRegistryProvider, useSlotActions } from "../../../../../src/core";
import { activePlugin, fakeRegistry } from "../../../../helpers/fakePlugins";

const icon = () => null;
const open = { slot: "patient.row-actions", name: "open", title: "a.open", icon, primary: true };

const registry = fakeRegistry([activePlugin("patient", { actionSlots: ["row-actions"] }), activePlugin("process", { actions: [open] })]);

function render(slot: string, value = registry) {
	const wrapper = ({ children }: { children: ReactNode }) => <PluginRegistryProvider registry={value}>{children}</PluginRegistryProvider>;
	return renderHook(({ slot: current }) => useSlotActions<{ primary?: boolean }>(current), { wrapper, initialProps: { slot } });
}

describe("useSlotActions", () => {
	it("returns the actions of the slot with the id of the contributor", () => {
		const { result } = render("patient.row-actions");

		expect(result.current).toEqual([{ ownerId: "process", action: open }]);
		expect(result.current[0]!.action.primary).toBe(true);
	});

	it("returns an empty list for an unknown slot", () => {
		expect(render("nobody.slot").result.current).toEqual([]);
	});

	it("keeps its identity across renders and for the same slot", () => {
		const { result, rerender } = render("patient.row-actions");
		const first = result.current;

		rerender({ slot: "patient.row-actions" });

		expect(result.current).toBe(first);
	});

	it("needs a registry above it", () => {
		expect(() => renderHook(() => useSlotActions("a.b"))).toThrow("usePluginRegistry must be used inside a PluginRegistryProvider");
	});
});
