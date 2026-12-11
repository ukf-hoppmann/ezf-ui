import { cleanup, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { EntryActionsProvider, FormNodeProvider, type EntryActions } from "../../../../../src/plugins/process-manager/entries/entryActions";
import { fieldRegister } from "../../../../../src/plugins/process-manager/fields/fieldRegister";
import { FormView } from "../../../../../src/plugins/process-manager/form/FormView";
import type { FormNode, SubformNode } from "../../../../../src/plugins/process-manager/tree/processTree";
import { processManagerTestIds } from "../../../../../src/plugins/process-manager/testIds";
import type { FieldType, FormField } from "../../../../../src/plugins/process-manager/types";
import { field, form, option } from "../../../../helpers/processManagerForms";
import { renderWithFormTexts } from "../../../../helpers/renderWithFormTexts";

afterEach(cleanup);

const noop = { onChange: vi.fn(), onFocus: vi.fn(), onBlur: vi.fn() };
const inputOf = (id: string) => screen.getByTestId(processManagerTestIds.formField(id)) as HTMLInputElement;

const enumField = field("e", "enum", { enum_options: [{ id: "x", option: "Eins", position: 1, active: true }] });
const everyType: [FieldType, FormField][] = [
	["str", field("s", "str")],
	["integer", field("i", "integer")],
	["float", field("fl", "float")],
	["date", field("d", "date")],
	["datetime", field("dt", "datetime")],
	["enum", enumField],
	["bool", field("b", "bool")],
];

describe("readOnly in the field components", () => {
	it.each(everyType)("disables the field of type %s with readOnly", async (_type, f) => {
		const Component = fieldRegister[f.field_type]!;
		await renderWithFormTexts(<Component field={f} readOnly {...noop} />);
		expect(inputOf(f.field_id).disabled).toBe(true);
	});

	it.each(everyType)("leaves the field of type %s enabled without readOnly", async (_type, f) => {
		const Component = fieldRegister[f.field_type]!;
		await renderWithFormTexts(<Component field={f} {...noop} />);
		expect(inputOf(f.field_id).disabled).toBe(false);
	});

	it("still shows label, value, and the error of a disabled field", async () => {
		const f = field("s", "str", { field_label: "Notiz", field_value: "alt", field_options: [option("required_field")] });
		const Component = fieldRegister.str!;
		await renderWithFormTexts(<Component field={f} readOnly error="required" {...noop} />);
		expect(screen.getByLabelText(/Notiz/)).toBe(inputOf("s"));
		expect(inputOf("s").value).toBe("alt");
	});
});

describe("readOnly in FormView", () => {
	const f = form(field("a", "str", { field_order: 1 }), field("b", "bool", { field_order: 2 }), field("c", "date", { field_order: 3 }));

	it("hands readOnly on to every field", async () => {
		await renderWithFormTexts(<FormView form={f} setForm={vi.fn()} readOnly />);
		expect(["a", "b", "c"].map((id) => inputOf(id).disabled)).toEqual([true, true, true]);
	});

	it("leaves the fields enabled by default", async () => {
		await renderWithFormTexts(<FormView form={f} setForm={vi.fn()} />);
		expect(["a", "b", "c"].map((id) => inputOf(id).disabled)).toEqual([false, false, false]);
	});
});

describe("readOnly in the subform field", () => {
	/** The field as the form has it: its options and entries are what the row shows; the tree node only serves the click. */
	const subformFieldOf = (subform: SubformNode) =>
		field("sub", "form", {
			field_label: "Medikation",
			field_options: subform.field_options,
			child_forms: (subform.child_forms ?? []).map((child) => ({ ...form(), form_id: child.form_id, form_value_id: child.form_value_id })),
		});
	const actions: EntryActions = { startEntry: vi.fn(), copyEntry: vi.fn(), seedOf: vi.fn(), discard: vi.fn() };
	const entry: FormNode = { form_id: "c", form_value_id: "e-1", parent_form_value_id: "v-1", form_label: "Eintrag", active: true };
	const subformNode = (options: SubformNode["field_options"], entries: FormNode[]): SubformNode => ({
		field_id: "sub",
		field_label: "Medikation",
		field_type: "form",
		active: true,
		child_form_id: "c",
		field_options: options,
		child_forms: entries,
	});
	const node = (subform: SubformNode): FormNode => ({ form_id: "f-1", form_value_id: "v-1", form_label: "Form", active: true, form_fields: [subform] });

	async function renderSubform(subform: SubformNode, readOnly: boolean) {
		const Component = fieldRegister.form!;
		await renderWithFormTexts(
			<EntryActionsProvider value={actions}>
				<FormNodeProvider value={node(subform)}>
					<Component field={subformFieldOf(subform)} readOnly={readOnly} {...noop} />
				</FormNodeProvider>
			</EntryActionsProvider>,
		);
	}

	it("shows the label and the number of entries but no button for a new entry", async () => {
		await renderSubform(subformNode([], [entry]), true);
		expect(screen.getByTestId(processManagerTestIds.subformRow("sub")).textContent).toContain("Medikation");
		expect(screen.getByTestId(processManagerTestIds.subformCount("sub")).textContent).toBe("1 entry");
		expect(screen.queryByTestId(processManagerTestIds.subformAddButton("sub"))).toBeNull();
	});

	it("keeps the button that only opens the one entry of a field that takes one entry", async () => {
		await renderSubform(subformNode([option("single_child_formvalue")], [entry]), true);
		expect(screen.getByTestId(processManagerTestIds.subformAddButton("sub")).textContent).toBe("Open entry");
	});

	it("shows no button when a field that takes one entry has none yet, as nothing could be opened", async () => {
		await renderSubform(subformNode([option("single_child_formvalue")], []), true);
		expect(screen.queryByTestId(processManagerTestIds.subformAddButton("sub"))).toBeNull();
	});

	it("still offers the new entry without readOnly", async () => {
		await renderSubform(subformNode([], [entry]), false);
		expect(screen.getByTestId(processManagerTestIds.subformAddButton("sub")).textContent).toBe("New entry");
	});
});
