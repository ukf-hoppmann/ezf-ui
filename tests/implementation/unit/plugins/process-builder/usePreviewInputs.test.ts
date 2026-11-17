import { act, renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { previewForm } from "../../../../../src/plugins/process-builder/model/previewForm";
import { usePreviewInputs } from "../../../../../src/plugins/process-builder/preview/usePreviewInputs";
import { field, form } from "./model/fixture";

const a = form("A", "A", 0, [field("a1", "a1", 0)]);
const b = form("B", "B", 1, [field("b1", "b1", 0)]);
const typed = (source: ReturnType<typeof previewForm>, value: string) => ({ ...source, form_fields: source.form_fields!.map((entry) => ({ ...entry, field_value: value })) });

describe("usePreviewInputs", () => {
	it("gives the form of the draft back as long as nothing was typed", () => {
		const { result } = renderHook(() => usePreviewInputs());
		const source = previewForm(a);

		expect(result.current.formOf(a, source)).toBe(source);
		expect(result.current.checked).toBe(false);
	});

	it("keeps the inputs of each form, also while another form is shown", () => {
		const { result } = renderHook(() => usePreviewInputs());
		const sourceA = previewForm(a);
		const sourceB = previewForm(b);

		act(() => result.current.setForm(a, typed(sourceA, "x")));
		act(() => result.current.setForm(b, typed(sourceB, "y")));

		expect(result.current.formOf(a, previewForm(a)).form_fields![0].field_value).toBe("x");
		expect(result.current.formOf(b, previewForm(b)).form_fields![0].field_value).toBe("y");
	});

	it("drops the inputs of a form whose draft changed", () => {
		const { result } = renderHook(() => usePreviewInputs());
		act(() => result.current.setForm(a, typed(previewForm(a), "x")));
		const changed = { ...a, form_label: "A neu" };
		const source = previewForm(changed);

		expect(result.current.formOf(changed, source)).toBe(source);
	});

	it("remembers that the user checked, until reset; reset also drops all inputs", () => {
		const { result } = renderHook(() => usePreviewInputs());
		act(() => result.current.setForm(a, typed(previewForm(a), "x")));
		act(() => result.current.check());
		expect(result.current.checked).toBe(true);

		act(() => result.current.reset());

		expect(result.current.checked).toBe(false);
		const source = previewForm(a);
		expect(result.current.formOf(a, source)).toBe(source);
	});
});
