import { cleanup, fireEvent, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { maxDate } from "../../../../../src/plugins/process-manager/fieldInput";
import { fieldRegister, type FieldComponentProps } from "../../../../../src/plugins/process-manager/fieldRegister";
import { processManagerTestIds } from "../../../../../src/plugins/process-manager/testIds";
import type { FormField } from "../../../../../src/plugins/process-manager/types";
import { field, option } from "../../../../helpers/processManagerForms";
import { renderWithFormTexts } from "../../../../helpers/renderWithFormTexts";

afterEach(cleanup);

async function renderField(f: FormField, props: Partial<FieldComponentProps> = {}) {
	const handlers = { onChange: vi.fn(), onFocus: vi.fn(), onBlur: vi.fn() };
	const Component = fieldRegister[f.field_type]!;
	await renderWithFormTexts(<Component field={f} {...handlers} {...props} />);
	return { ...handlers, input: screen.getByTestId(processManagerTestIds.formField(f.field_id)) as HTMLInputElement };
}

describe("fieldRegister", () => {
	it("has a component for every type that can be filled in, and none for subforms yet", () => {
		for (const type of ["str", "integer", "float", "date", "datetime", "enum", "bool"] as const) expect(fieldRegister[type]).toBeDefined();
		expect(fieldRegister.form).toBeUndefined();
	});
});

describe("text field", () => {
	it("shows label and value, and gives the typed text with an empty input as null", async () => {
		const { input, onChange } = await renderField(field("t", "str", { field_label: "Notiz", field_value: "alt" }));
		expect(screen.getByLabelText("Notiz")).toBe(input);
		expect(input.value).toBe("alt");
		fireEvent.change(input, { target: { value: "neu" } });
		expect(onChange).toHaveBeenLastCalledWith("neu");
		fireEvent.change(input, { target: { value: "" } });
		expect(onChange).toHaveBeenLastCalledWith(null);
	});

	it("marks a required field, and reports focus and leaving", async () => {
		const { input, onFocus, onBlur } = await renderField(field("t", "str", { field_options: [option("required_field")] }));
		expect(input.required).toBe(true);
		fireEvent.focus(input);
		fireEvent.blur(input);
		expect(onFocus).toHaveBeenCalledOnce();
		expect(onBlur).toHaveBeenCalledOnce();
	});

	it("does not mark an optional field, nor one with an inactive required option", async () => {
		const { input } = await renderField(field("t", "str", { field_options: [option("required_field", false)] }));
		expect(input.required).toBe(false);
	});

	it.each([
		["required", "This field is required."],
		["regex", "This value has the wrong format."],
		["unique", "This value is already taken."],
	] as const)("shows the error %s with its text", async (error, text) => {
		await renderField(field("t", "str"), { error });
		expect(screen.getByTestId(processManagerTestIds.formFieldError("t")).textContent).toBe(text);
		expect(screen.getByTestId(processManagerTestIds.formField("t")).getAttribute("aria-invalid")).toBe("true");
	});

	it("shows no error text without an error", async () => {
		await renderField(field("t", "str"));
		expect(screen.queryByTestId(processManagerTestIds.formFieldError("t"))).toBeNull();
	});
});

describe("number fields", () => {
	it("gives an integer as a number and ignores letters and decimals", async () => {
		const { input, onChange } = await renderField(field("n", "integer", { field_value: 7 }));
		expect(input.type).toBe("number");
		expect(input.value).toBe("7");
		fireEvent.change(input, { target: { value: "42" } });
		expect(onChange).toHaveBeenLastCalledWith(42);
		fireEvent.change(input, { target: { value: "" } });
		expect(onChange).toHaveBeenLastCalledWith(null);
		onChange.mockClear();
		fireEvent.change(input, { target: { value: "1.5" } });
		expect(onChange).not.toHaveBeenCalled();
	});

	it("gives a decimal number as a number", async () => {
		const { input, onChange } = await renderField(field("n", "float"));
		fireEvent.change(input, { target: { value: "1.5" } });
		expect(onChange).toHaveBeenLastCalledWith(1.5);
	});

	it("shows 0 as 0, not as empty", async () => {
		const { input } = await renderField(field("n", "integer", { field_value: 0 }));
		expect(input.value).toBe("0");
	});
});

describe("date fields", () => {
	it("is a date input with the latest allowed day", async () => {
		const f = field("d", "date", { restriction_dateField_min_date: "today", field_value: "2026-01-02" });
		const { input, onChange } = await renderField(f);
		expect(input.type).toBe("date");
		expect(input.max).toBe(maxDate(f));
		fireEvent.change(input, { target: { value: "2026-03-04" } });
		expect(onChange).toHaveBeenLastCalledWith("2026-03-04");
	});

	it("has no maximum without a restriction", async () => {
		const { input } = await renderField(field("d", "date"));
		expect(input.max).toBe("");
	});

	it("is a date and time input", async () => {
		const { input, onChange } = await renderField(field("dt", "datetime"));
		expect(input.type).toBe("datetime-local");
		fireEvent.change(input, { target: { value: "2026-03-04T10:30" } });
		expect(onChange).toHaveBeenLastCalledWith("2026-03-04T10:30");
	});
});

describe("choice fields", () => {
	const choices = [
		{ id: "b", option: "Zweite", position: 2, active: true },
		{ id: "x", option: "Gesperrt", position: 3, active: false },
		{ id: "a", option: "Erste", position: 1, active: true },
	];

	it("lists no selection first, then the active options by position, and gives the id", async () => {
		const { input, onChange } = await renderField(field("e", "enum", { enum_options: choices, field_value: "a" }));
		expect(Array.from(input.querySelectorAll("option")).map((o) => o.textContent)).toEqual(["No selection", "Erste", "Zweite"]);
		expect(input.value).toBe("a");
		fireEvent.change(input, { target: { value: "b" } });
		expect(onChange).toHaveBeenLastCalledWith("b");
		fireEvent.change(input, { target: { value: "" } });
		expect(onChange).toHaveBeenLastCalledWith(null);
	});

	it("shows an enum without value as no selection", async () => {
		const { input } = await renderField(field("e", "enum", { enum_options: choices }));
		expect(input.value).toBe("");
	});

	it("lets the user choose yes, no or nothing for a yes/no field", async () => {
		const { input, onChange } = await renderField(field("b", "bool", { field_value: false }));
		expect(Array.from(input.querySelectorAll("option")).map((o) => o.textContent)).toEqual(["No selection", "Yes", "No"]);
		expect(input.value).toBe("false");
		fireEvent.change(input, { target: { value: "true" } });
		expect(onChange).toHaveBeenLastCalledWith(true);
		fireEvent.change(input, { target: { value: "" } });
		expect(onChange).toHaveBeenLastCalledWith(null);
	});

	it("shows an unset yes/no field as no selection and marks it when required", async () => {
		const { input } = await renderField(field("b", "bool", { field_options: [option("required_field")] }));
		expect(input.value).toBe("");
		expect(input.required).toBe(true);
	});
});
