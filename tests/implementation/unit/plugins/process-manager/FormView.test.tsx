import { cleanup, fireEvent, screen } from "@testing-library/react";
import { useState } from "react";
import { I18nextProvider } from "react-i18next";
import { afterEach, describe, expect, it, vi } from "vitest";
import { fieldRegister, type FieldComponentProps } from "../../../../../src/plugins/process-manager/fieldRegister";
import { FormView, type FormViewProps } from "../../../../../src/plugins/process-manager/FormView";
import { processManagerTestIds } from "../../../../../src/plugins/process-manager/testIds";
import type { Form } from "../../../../../src/plugins/process-manager/types";
import { field, form, option } from "../../../../helpers/processManagerForms";
import { renderWithFormTexts } from "../../../../helpers/renderWithFormTexts";

afterEach(cleanup);

const required = [option("required_field")];
const input = (id: string) => screen.getByTestId(processManagerTestIds.formField(id)) as HTMLInputElement;
const errorOf = (id: string) => screen.queryByTestId(processManagerTestIds.formFieldError(id))?.textContent;

/** A `FormView` in a parent that keeps the form, as the page will. */
function Holder({ initial, ...props }: { initial: Form } & Partial<FormViewProps>) {
	const [current, setCurrent] = useState(initial);
	return <FormView form={current} setForm={setCurrent} {...props} />;
}

describe("FormView", () => {
	it("shows the active fields with a component in the order of field_order", async () => {
		const f = form(
			field("c", "str", { field_order: 3 }),
			field("a", "str", { field_order: 1 }),
			field("off", "str", { field_order: 2, active: false }),
			field("sub", "form", { field_order: 4 }),
			field("b", "integer", { field_order: 2 }),
		);
		await renderWithFormTexts(<Holder initial={f} />);
		const ids = Array.from(document.querySelectorAll("[data-testid^='process-manager.form-field.']")).map((el) => el.getAttribute("data-testid"));
		expect(ids).toEqual(["a", "b", "c"].map(processManagerTestIds.formField));
		expect(screen.getByTestId(processManagerTestIds.formView)).toBeDefined();
	});

	it("shows a form without fields as empty", async () => {
		await renderWithFormTexts(<Holder initial={{ ...form(), form_fields: undefined }} />);
		expect(screen.getByTestId(processManagerTestIds.formView).children.length).toBe(0);
	});

	it("converts every input with the default and hands the result to setForm", async () => {
		const f = form(field("a", "str", { field_value: "alt" }));
		const setForm = vi.fn();
		await renderWithFormTexts(<FormView form={f} setForm={setForm} />);
		fireEvent.change(input("a"), { target: { value: "neu" } });
		expect(setForm).toHaveBeenCalledOnce();
		expect(setForm.mock.calls[0][0].form_fields[0].field_value).toBe("neu");
		expect(f.form_fields![0].field_value).toBe("alt");
	});

	it("uses its own conversion instead of the default", async () => {
		const f = form(field("a", "str"));
		const setForm = vi.fn();
		const applyChange = vi.fn((current: Form) => ({ ...current, form_name: "geändert" }));
		await renderWithFormTexts(<FormView form={f} setForm={setForm} applyChange={applyChange} />);
		fireEvent.change(input("a"), { target: { value: "x" } });
		expect(applyChange).toHaveBeenCalledWith(f, f.form_fields![0], "x");
		expect(setForm).toHaveBeenCalledWith({ ...f, form_name: "geändert" });
	});

	it("shows no error before the field was touched", async () => {
		await renderWithFormTexts(<Holder initial={form(field("a", "str", { field_options: required }))} />);
		expect(errorOf("a")).toBeUndefined();
	});

	it("shows the error of a field after leaving it, and not that of an untouched one", async () => {
		const f = form(field("a", "str", { field_options: required }), field("b", "str", { field_options: required }));
		await renderWithFormTexts(<Holder initial={f} />);
		fireEvent.focus(input("a"));
		fireEvent.blur(input("a"));
		expect(errorOf("a")).toBe("This field is required.");
		expect(errorOf("b")).toBeUndefined();
	});

	it("shows the error of a field while it is changed, and drops it when the value is fine", async () => {
		const f = form(field("a", "str", { field_regex_validation: "^\\d{3}$" }));
		await renderWithFormTexts(<Holder initial={f} />);
		fireEvent.change(input("a"), { target: { value: "12" } });
		expect(errorOf("a")).toBe("This value has the wrong format.");
		fireEvent.change(input("a"), { target: { value: "123" } });
		expect(errorOf("a")).toBeUndefined();
	});

	it("shows all errors with showAllErrors, also of untouched fields", async () => {
		const f = form(field("a", "str", { field_options: required }), field("b", "str", { field_options: required }), field("c", "str"));
		await renderWithFormTexts(<Holder initial={f} showAllErrors />);
		expect(errorOf("a")).toBe("This field is required.");
		expect(errorOf("b")).toBe("This field is required.");
		expect(errorOf("c")).toBeUndefined();
	});

	it("takes the taken values for unique fields from the caller", async () => {
		const f = form(field("u", "str", { field_options: [option("unique_fieldvalue")] }));
		const takenValues = vi.fn(() => ["A1"]);
		await renderWithFormTexts(<Holder initial={f} takenValues={takenValues} />);
		fireEvent.change(input("u"), { target: { value: "A1" } });
		expect(errorOf("u")).toBe("This value is already taken.");
		fireEvent.change(input("u"), { target: { value: "B2" } });
		expect(errorOf("u")).toBeUndefined();
	});

	it("tells the caller which field the user entered, with the field", async () => {
		const f = form(field("a", "str"));
		const onFieldFocus = vi.fn();
		await renderWithFormTexts(<FormView form={f} setForm={vi.fn()} onFieldFocus={onFieldFocus} />);
		fireEvent.focus(input("a"));
		expect(onFieldFocus).toHaveBeenCalledWith(f.form_fields![0]);
	});

	it("forgets what was touched when another form is shown", async () => {
		const first: Form = { ...form(field("a", "str", { field_options: required })), form_value_id: "v-1" };
		const second: Form = { ...first, form_value_id: "v-2" };
		const { rerender, i18n } = await renderWithFormTexts(<FormView form={first} setForm={vi.fn()} />);
		fireEvent.focus(input("a"));
		fireEvent.blur(input("a"));
		expect(errorOf("a")).toBe("This field is required.");
		rerender(
			<I18nextProvider i18n={i18n}>
				<FormView form={second} setForm={vi.fn()} />
			</I18nextProvider>,
		);
		expect(errorOf("a")).toBeUndefined();
	});

	it("works with yes/no and choice fields next to text fields", async () => {
		const f = form(field("b", "bool", { field_order: 1 }), field("e", "enum", { field_order: 2, enum_options: [{ id: "x", option: "Eins", position: 1, active: true }] }));
		await renderWithFormTexts(<Holder initial={f} />);
		fireEvent.change(input("b"), { target: { value: "true" } });
		fireEvent.change(input("e"), { target: { value: "x" } });
		expect(input("b").value).toBe("true");
		expect(input("e").value).toBe("x");
	});

	it("shows the replacement component of a field type instead of the one of the register", async () => {
		const f = form(field("a", "str", { field_order: 1 }), field("sub", "form", { field_order: 2, field_label: "Unter" }), field("b", "integer", { field_order: 3 }));
		const Replacement = ({ field: own }: FieldComponentProps) => <div data-testid={`ersatz.${own.field_id}`}>{own.field_label}</div>;
		await renderWithFormTexts(<Holder initial={f} fieldComponents={{ form: Replacement }} />);
		expect(screen.getByTestId("ersatz.sub").textContent).toBe("Unter");
		expect(input("a")).toBeDefined();
		expect(input("b")).toBeDefined();
	});

	it("replaces only the named types and leaves the register itself unchanged", async () => {
		const f = form(field("a", "str"));
		const Replacement = () => <div data-testid="ersatz" />;
		await renderWithFormTexts(<Holder initial={f} fieldComponents={{ integer: Replacement }} />);
		expect(input("a")).toBeDefined();
		expect(screen.queryByTestId("ersatz")).toBeNull();
		expect(fieldRegister.integer).not.toBe(Replacement);
	});

	it("gives a replacement component the same props as a component of the register", async () => {
		const f = form(field("a", "str", { field_value: "alt" }));
		const setForm = vi.fn();
		const Replacement = ({ field: own, onChange }: FieldComponentProps) => (
			<button data-testid="ersatz" onClick={() => onChange("neu")}>
				{own.field_id}
			</button>
		);
		await renderWithFormTexts(<FormView form={f} setForm={setForm} fieldComponents={{ str: Replacement }} />);
		fireEvent.click(screen.getByTestId("ersatz"));
		expect(setForm.mock.calls[0][0].form_fields[0].field_value).toBe("neu");
	});
});
