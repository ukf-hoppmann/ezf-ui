import { describe, expect, it } from "vitest";
import type { FormNode, ProcessTree } from "../../../../../src/plugins/process-manager/tree/processTree";
import { buildSaveRequest, isFormDirty } from "../../../../../src/plugins/process-manager/form/saveRequest";
import { field, form } from "../../../../helpers/processManagerForms";

const node = (extra: Partial<FormNode>): FormNode => ({ form_id: "f-1", form_label: "F", active: true, ...extra });
const saved: ProcessTree = { process_id: "t-1", process_value_id: "p-1", process_name: null, current_step: 1, forms: [] };
const fromTemplate: ProcessTree = { ...saved, process_value_id: undefined };
const filled = form(field("a", "str", { field_value: "x" }));

describe("buildSaveRequest", () => {
	it("saves a main form of a saved process to persistProcessForm, not as new", () => {
		expect(buildSaveRequest({ tree: saved, node: node({ form_value_id: "v-1" }), form: filled, patientId: "pat", processValueId: "p-1" })).toEqual({
			url: "persistProcessForm/",
			body: { is_new: false, process_value_id: "p-1", patient_id: "pat", process_id: "t-1", process_form: filled },
		});
	});

	it("marks the first save of a new process as new, with the process_value_id made by the frontend", () => {
		const request = buildSaveRequest({ tree: fromTemplate, node: node({}), form: filled, patientId: "pat", processValueId: "p-new" });
		expect(request.url).toBe("persistProcessForm/");
		expect(request.body).toMatchObject({ is_new: true, process_value_id: "p-new" });
	});

	it("does not mark a form that is not filled in yet of a saved process as new", () => {
		expect(buildSaveRequest({ tree: saved, node: node({}), form: filled, patientId: "pat", processValueId: "p-1" }).body).toMatchObject({ is_new: false });
	});

	it("saves an entry to persistRecursiveProcessForm with child_form, never as new", () => {
		const request = buildSaveRequest({ tree: saved, node: node({ form_value_id: "v-e", parent_form_value_id: "v-1" }), form: filled, patientId: "pat", processValueId: "p-1" });
		expect(request).toEqual({
			url: "persistRecursiveProcessForm/",
			body: { is_new: false, process_value_id: "p-1", patient_id: "pat", process_id: "t-1", child_form: filled },
		});
	});
});

describe("isFormDirty", () => {
	const base = form(field("a", "str", { field_value: "x" }), field("b", "bool", { field_value: null }));
	const withValue = (source: typeof base, id: string, value: string | null) => ({
		...source,
		form_fields: source.form_fields!.map((entry) => (entry.field_id === id ? { ...entry, field_value: value } : entry)),
	});

	it("is false for the same form and for a copy", () => {
		expect(isFormDirty(base, base)).toBe(false);
		expect(isFormDirty(base, structuredClone(base))).toBe(false);
	});

	it("is true when a field value differs", () => {
		expect(isFormDirty(base, withValue(base, "a", "y"))).toBe(true);
	});

	it("is false again when the value is changed back", () => {
		expect(isFormDirty(base, withValue(withValue(base, "a", "y"), "a", "x"))).toBe(false);
	});

	it("treats null and a missing value alike", () => {
		const missing = { ...base, form_fields: [base.form_fields![0]!, { ...base.form_fields![1]!, field_value: undefined as unknown as null }] };
		expect(isFormDirty(base, missing)).toBe(false);
	});
});
