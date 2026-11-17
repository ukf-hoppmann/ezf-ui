import { act, render } from "@testing-library/react";
import { createMemoryRouter, RouterProvider, useNavigate } from "react-router";
import { describe, expect, it } from "vitest";
import { PluginRegistryProvider } from "../../../../../src/core";
import { PluginIdProvider } from "../../../../../src/core/plugins/PluginIdProvider";
import { DropEventsContext, type DropListener } from "../../../../../src/plugins/process-builder/dnd/dropEvents";
import { TemplateDraftProvider } from "../../../../../src/plugins/process-builder/templates/TemplateDraftProvider";
import { FieldSelectionProvider } from "../../../../../src/plugins/process-builder/selection/FieldSelectionProvider";
import { useFieldSelection } from "../../../../../src/plugins/process-builder/selection/useFieldSelection";
import { useTemplateDraft } from "../../../../../src/plugins/process-builder/templates/useTemplateDraft";
import { activePlugin, fakeRegistry } from "../../../../helpers/fakePlugins";
import { sample } from "./model/fixture";

const builder = { ...activePlugin("process-builder"), settings: { nameSeparator: "|$|" } };

/** What the test reads and drives: the hooks of the page, a way to change the address, and a way to tell of a drop. */
function setup(path = "/?form=A") {
	const listeners = new Set<DropListener>();
	const events = {
		subscribe(listener: DropListener) {
			listeners.add(listener);
			return () => void listeners.delete(listener);
		},
		drop() {},
	};
	const current: { selection?: ReturnType<typeof useFieldSelection>; draft?: ReturnType<typeof useTemplateDraft>; go?: (to: string) => void } = {};
	function Probe() {
		current.selection = useFieldSelection();
		current.draft = useTemplateDraft();
		const navigate = useNavigate();
		current.go = (to) => void navigate(to);
		return null;
	}
	const router = createMemoryRouter(
		[
			{
				path: "/",
				element: (
					<PluginRegistryProvider registry={fakeRegistry([builder])}>
						<PluginIdProvider id="process-builder">
							<TemplateDraftProvider initial={sample()}>
								<DropEventsContext.Provider value={events}>
									<FieldSelectionProvider>
										<Probe />
									</FieldSelectionProvider>
								</DropEventsContext.Provider>
							</TemplateDraftProvider>
						</PluginIdProvider>
					</PluginRegistryProvider>
				),
			},
		],
		{ initialEntries: [path] },
	);
	render(<RouterProvider router={router} />);
	return {
		current,
		drop: (result: Parameters<DropListener>[0]) => act(() => listeners.forEach((listener) => listener(result))),
	};
}

describe("useFieldSelection", () => {
	it("starts without a chosen field", () => {
		const { current } = setup();

		expect(current.selection!.selectedId).toBeUndefined();
	});

	it("keeps the chosen field of the shown form", () => {
		const { current } = setup();

		act(() => current.selection!.select("a2"));

		expect(current.selection!.selectedId).toBe("a2");
	});

	it("ends the choice with undefined", () => {
		const { current } = setup();
		act(() => current.selection!.select("a2"));

		act(() => current.selection!.select(undefined));

		expect(current.selection!.selectedId).toBeUndefined();
	});

	it("drops the choice when another form is shown, and does not bring it back with the first form", () => {
		const { current } = setup();
		act(() => current.selection!.select("a2"));

		act(() => current.go!("/?form=B"));
		expect(current.selection!.selectedId).toBeUndefined();

		act(() => current.go!("/?form=A"));
		expect(current.selection!.selectedId).toBeUndefined();
	});

	it("drops the choice when the field is gone from the form", () => {
		const { current } = setup();
		act(() => current.selection!.select("a2"));

		act(() => current.draft!.actions.removeField("a2"));

		expect(current.selection!.selectedId).toBeUndefined();
	});

	it("chooses a field that was dropped into the shown form", () => {
		const { current, drop } = setup();

		drop({ template: sample(), addedFieldId: "a1", addedToFormId: "A" });

		expect(current.selection!.selectedId).toBe("a1");
	});

	it("does not choose a field that was dropped into another form", () => {
		const { current, drop } = setup();

		drop({ template: sample(), addedFieldId: "b1", addedToFormId: "B" });

		expect(current.selection!.selectedId).toBeUndefined();
	});
});
