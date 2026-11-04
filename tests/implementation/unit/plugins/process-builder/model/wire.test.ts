import { describe, expect, it } from "vitest";
import { templateFromBackend, templateToRequest, type BackendForm, type BackendProcess } from "../../../../../../src/plugins/process-builder/model/wire";
import { newField, newTemplate } from "../../../../../../src/plugins/process-builder/model/createTemplate";
import { insertField, removeField, renameMainForm, renameTemplate, setFieldOption } from "../../../../../../src/plugins/process-builder/model/edit";
import { findField, findForm } from "../../../../../../src/plugins/process-builder/model/query";

const SEP = "|$|";

const process: BackendProcess = { process_id: "p1", process_name: "Studie", current_step: 1, changed_at: "x", created_at: "y" } as BackendProcess;

function backendForm(): BackendForm {
	return {
		form_id: "f1",
		form_name: "Studie|$|Basis",
		form_label: "Basis",
		form_position: 3,
		active: null,
		created_at: "2026-01-01",
		form_fields: [
			{ field_id: "a", field_name: "n", field_label: "Alter", field_type: "integer", field_order: 7, field_value: null, active: null, field_regex_restriction: "^\\d+$", unknownByUs: 1 } as never,
			{
				field_id: "s",
				field_name: "n2",
				field_label: "Medikation",
				field_type: "form",
				field_order: 9,
				field_value: null,
				active: true,
				child_form_id: "c1",
				field_options: [{ id: "o", option: "single_child_formvalue", active: true }],
				child_forms: [{ form_id: "c1", form_name: "k", form_label: "Medikation", form_position: 0, active: true, created_at: "x", form_fields: [{ field_id: "m", field_name: "n3", field_label: "Name", field_type: "str", field_order: 0, field_value: null, active: false }] }],
			},
		],
	};
}

describe("templateFromBackend", () => {
	const template = templateFromBackend(process, [backendForm()]);

	it("takes id and name of the process, nothing else of it", () => {
		expect(template).toEqual({ process_id: "p1", process_name: "Studie", forms: expect.any(Array) });
	});

	it("reads a missing process name as empty", () => {
		expect(templateFromBackend({ ...process, process_name: null }, []).process_name).toBe("");
	});

	it("reads active null as active, and keeps inactive", () => {
		expect(findForm(template, "f1")!.active).toBe(true);
		expect(findField(template, "a")!.active).toBe(true);
		expect(findField(template, "m")!.active).toBe(false);
	});

	it("drops the values and the dates of the backend", () => {
		expect(findForm(template, "f1")).not.toHaveProperty("created_at");
		expect(findField(template, "a")).not.toHaveProperty("field_value");
	});

	it("keeps what the editor does not know yet: patterns, ids, and fields of the backend it has not heard of", () => {
		expect(findField(template, "a")).toMatchObject({ field_regex_restriction: "^\\d+$", unknownByUs: 1 });
		expect(findField(template, "s")!.child_form_id).toBe("c1");
	});

	it("gives a field without options or choices empty lists", () => {
		expect(findField(template, "a")).toMatchObject({ field_options: [], enum_options: [], child_forms: [] });
	});

	it("reads the subform of a subform field", () => {
		expect(findField(template, "s")!.child_forms.map((f) => f.form_id)).toEqual(["c1"]);
		expect(findField(template, "m")).toBeDefined();
	});

	it("keeps the positions as they are, removed ones included", () => {
		expect(findForm(template, "f1")!.form_position).toBe(3);
		expect(findField(template, "a")!.field_order).toBe(7);
	});
});

describe("templateToRequest", () => {
	const loaded = templateFromBackend(process, [backendForm()]);

	it("is a list of the one template, without dates", () => {
		const request = templateToRequest(loaded, SEP);

		expect(request).toHaveLength(1);
		expect(request[0]).toMatchObject({ process_id: "p1", process_name: "Studie" });
		expect(request[0]).not.toHaveProperty("created_at");
		expect(request[0]).not.toHaveProperty("changed_at");
		expect(request[0]!.forms[0]).not.toHaveProperty("created_at");
	});

	it("builds the names from the labels and numbers the active elements from 0", () => {
		const form = templateToRequest(loaded, SEP)[0]!.forms[0]!;

		expect(form).toMatchObject({ form_name: "Studie|$|Basis", form_position: 0, active: true });
		expect(form.form_fields[0]).toMatchObject({ field_id: "a", field_name: "Studie|$|Basis|$|Alter", field_order: 0 });
		expect(form.form_fields[1]).toMatchObject({ field_id: "s", field_name: "Studie|$|Basis|$|Medikation", field_order: 1 });
	});

	it("sends every field with an empty value and a real flag", () => {
		const fields = templateToRequest(loaded, SEP)[0]!.forms[0]!.form_fields;

		expect(fields.every((field) => field.field_value === null && typeof field.active === "boolean")).toBe(true);
	});

	it("sends what it read from the backend back unchanged", () => {
		const field = templateToRequest(loaded, SEP)[0]!.forms[0]!.form_fields[0] as unknown as Record<string, unknown>;

		expect(field).toMatchObject({ field_regex_restriction: "^\\d+$", unknownByUs: 1 });
	});

	it("sends the subform inside its field, with inactive fields", () => {
		const subform = templateToRequest(loaded, SEP)[0]!.forms[0]!.form_fields[1]!.child_forms![0]!;

		expect(subform).toMatchObject({ form_id: "c1", form_name: "Studie|$|Basis|$|Medikation_child_form", form_label: "Medikation" });
		expect(subform.form_fields[0]).toMatchObject({ field_id: "m", active: false });
	});

	it("sends a new template with its new ids", () => {
		const fresh = newTemplate();
		const template = renameTemplate(insertField(fresh, fresh.forms[0]!.form_id, newField("str", "x")), "Neu");

		const form = templateToRequest(template, SEP)[0]!.forms[0]!;

		expect(form).toMatchObject({ form_id: fresh.forms[0]!.form_id, form_name: "Neu|$|", form_position: 0 });
		expect(form.form_fields[0]).toMatchObject({ field_name: "Neu|$||$|x", field_value: null });
	});

	it("follows the edits: names, activity, options", () => {
		const edited = setFieldOption(removeField(renameMainForm(renameTemplate(loaded, "Neu"), "f1", "Kern"), "a"), "s", "required_field", true);

		const form = templateToRequest(edited, SEP)[0]!.forms[0]!;

		expect(form.form_name).toBe("Neu|$|Kern");
		expect(form.form_fields.find((f) => f.field_id === "a")!.active).toBe(false);
		expect(form.form_fields.find((f) => f.field_id === "s")!.field_options).toHaveLength(2);
	});

	it("does not change the template it is given", () => {
		const snapshot = structuredClone(loaded);

		templateToRequest(loaded, SEP);

		expect(loaded).toEqual(snapshot);
	});
});
