import { cleanup, render } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { PluginRegistryProvider, type SlotAction } from "../../../../../../src/core";
import { logging } from "../../../../../../src/core/logging/logging";
import { MemorySink } from "../../../../../../src/core/logging/MemorySink";
import { patientRowActionsSlot, type PatientRowAction } from "../../../../../../src/plugins/patient";
import { usePatientRowActions } from "../../../../../../src/plugins/patient/rowActions/usePatientRowActions";
import { activePlugin, fakeRegistry } from "../../../../../helpers/fakePlugins";

const icon = () => null;
const action = (name: string, extra: Record<string, unknown> = {}) => ({ slot: patientRowActionsSlot, name, title: `t.${name}`, icon, ...extra });
const sink = new MemorySink("patient-row-actions-test");

function renderActions(actions: ReturnType<typeof action>[]) {
	const registry = fakeRegistry([activePlugin("ward", { actions })]);
	const seen: (readonly SlotAction<PatientRowAction>[])[] = [];
	function Probe() {
		seen.push(usePatientRowActions());
		return null;
	}
	const ui = (
		<PluginRegistryProvider registry={registry}>
			<Probe />
		</PluginRegistryProvider>
	);
	const view = render(ui);
	return { seen, rerender: () => view.rerender(ui) };
}
const warnings = () => sink.entries.filter((entry) => entry.level === "warn");

describe("usePatientRowActions", () => {
	beforeEach(() => logging.addSink(sink, { level: "debug" }));
	afterEach(() => {
		cleanup();
		logging.removeSink(sink.name);
		sink.entries.length = 0;
	});

	it("returns the valid actions of the slot in the order of the registry", () => {
		const { seen } = renderActions([action("b", { primary: true }), action("a", { view: { x: "1" } })]);

		expect(seen.at(-1)!.map(({ ownerId, action }) => [ownerId, action.name])).toEqual([
			["ward", "b"],
			["ward", "a"],
		]);
		expect(warnings()).toEqual([]);
	});

	it("leaves out invalid actions and warns once for each, however often it renders", () => {
		const { seen, rerender } = renderActions([action("good"), action("bad", { primary: "yes" }), action("worse", { view: { x: 1 } })]);
		rerender();
		rerender();

		expect(seen.at(-1)!.map(({ action }) => action.name)).toEqual(["good"]);
		const messages = warnings().map((entry) => entry.message);
		expect(messages).toHaveLength(2);
		expect(messages[0]).toContain("bad");
		expect(messages[1]).toContain("worse");
	});

	it("keeps the same list over renderings", () => {
		const { seen, rerender } = renderActions([action("a")]);
		rerender();

		expect(seen.at(-1)).toBe(seen[0]);
	});
});
