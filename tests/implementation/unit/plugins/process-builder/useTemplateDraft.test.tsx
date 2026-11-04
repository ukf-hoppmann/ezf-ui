import { act, renderHook } from "@testing-library/react";
import type { ReactNode } from "react";
import { describe, expect, it } from "vitest";
import { PluginRegistryProvider } from "../../../../../src/core";
import { PluginIdProvider } from "../../../../../src/core/plugins/PluginIdProvider";
import { TemplateDraftProvider } from "../../../../../src/plugins/process-builder/TemplateDraftProvider";
import { useTemplateDraft } from "../../../../../src/plugins/process-builder/useTemplateDraft";
import { fakeRegistry, activePlugin } from "../../../../helpers/fakePlugins";
import { sample } from "./model/fixture";

const builder = { ...activePlugin("process-builder"), settings: { nameSeparator: "|$|" } };

function wrapperFor(initial = sample()) {
	return function Wrapper({ children }: { children: ReactNode }) {
		return (
			<PluginRegistryProvider registry={fakeRegistry([builder])}>
				<PluginIdProvider id="process-builder">
					<TemplateDraftProvider initial={initial}>{children}</TemplateDraftProvider>
				</PluginIdProvider>
			</PluginRegistryProvider>
		);
	};
}

describe("useTemplateDraft", () => {
	it("starts with the given template, without unsaved changes and without problems", () => {
		const { result } = renderHook(() => useTemplateDraft(), { wrapper: wrapperFor() });

		expect(result.current.template).toEqual(sample());
		expect(result.current.dirty).toBe(false);
		expect(result.current.problems).toEqual([]);
	});

	it("changes the draft through the actions, which are the functions of the model", () => {
		const { result } = renderHook(() => useTemplateDraft(), { wrapper: wrapperFor() });

		act(() => result.current.actions.renameTemplate("Neu"));

		expect(result.current.template.process_name).toBe("Neu");
		expect(result.current.dirty).toBe(true);
	});

	it("applies several actions one after the other, each on the result of the last", () => {
		const { result } = renderHook(() => useTemplateDraft(), { wrapper: wrapperFor() });

		act(() => {
			result.current.actions.renameTemplate("A");
			result.current.actions.setFieldLabel("a1", "Alter");
		});

		expect(result.current.template.process_name).toBe("A");
		expect(result.current.template.forms[0]!.form_fields[0]!.field_label).toBe("Alter");
	});

	it("is not dirty once the draft equals the loaded state again", () => {
		const { result } = renderHook(() => useTemplateDraft(), { wrapper: wrapperFor() });

		act(() => result.current.actions.renameTemplate("Neu"));
		act(() => result.current.actions.renameTemplate("P"));

		expect(result.current.dirty).toBe(false);
	});

	it("takes the draft as the saved state with markSaved", () => {
		const { result } = renderHook(() => useTemplateDraft(), { wrapper: wrapperFor() });
		act(() => result.current.actions.renameTemplate("Neu"));

		act(() => result.current.markSaved(result.current.template));

		expect(result.current.dirty).toBe(false);
		expect(result.current.template.process_name).toBe("Neu");
	});

	it("shows the problems of the draft only after showProblems, then keeps them current while the user edits", () => {
		const { result } = renderHook(() => useTemplateDraft(), { wrapper: wrapperFor() });
		act(() => result.current.actions.renameTemplate(""));
		expect(result.current.problems).toEqual([]);

		act(() => result.current.showProblems());
		expect(result.current.problems).toEqual([{ id: "p", element: "template", reason: "empty" }]);

		act(() => result.current.actions.renameTemplate("Fixed"));
		expect(result.current.problems).toEqual([]);
	});

	it("tells whether the draft has problems without showing them", () => {
		const { result } = renderHook(() => useTemplateDraft(), { wrapper: wrapperFor() });
		act(() => result.current.actions.renameTemplate(""));

		expect(result.current.validate()).toEqual([{ id: "p", element: "template", reason: "empty" }]);
		expect(result.current.problems).toEqual([]);
	});

	it("hides the problems again after markSaved", () => {
		const { result } = renderHook(() => useTemplateDraft(), { wrapper: wrapperFor() });
		act(() => result.current.showProblems());
		act(() => result.current.actions.renameTemplate(""));

		act(() => result.current.actions.renameTemplate("Ok"));
		act(() => result.current.markSaved(result.current.template));
		act(() => result.current.actions.renameTemplate(""));

		expect(result.current.problems).toEqual([]);
	});

	it("keeps edits made while a save was running as unsaved changes", () => {
		const { result } = renderHook(() => useTemplateDraft(), { wrapper: wrapperFor() });
		act(() => result.current.actions.renameTemplate("Gesendet"));
		const sent = result.current.template;
		act(() => result.current.actions.renameTemplate("Danach"));

		act(() => result.current.markSaved(sent));

		expect(result.current.dirty).toBe(true);
		expect(result.current.template.process_name).toBe("Danach");
	});

	it("uses the separator of the settings of the plugin to find the separator in a label", () => {
		const { result } = renderHook(() => useTemplateDraft(), { wrapper: wrapperFor() });
		act(() => result.current.actions.setFieldLabel("a1", "x|$|y"));

		expect(result.current.validate()).toEqual([{ id: "a1", element: "field", reason: "separator" }]);
	});

	it("throws outside the provider", () => {
		const original = console.error;
		console.error = () => {};
		try {
			expect(() => renderHook(() => useTemplateDraft())).toThrow("useTemplateDraft must be used inside a TemplateDraftProvider");
		} finally {
			console.error = original;
		}
	});
});
