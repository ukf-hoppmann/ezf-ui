import { describe, expect, it } from "vitest";
import { nodeFormRequest } from "../../../../../src/plugins/process-manager/form/nodeFormRequest";
import type { FormNode, ProcessTree } from "../../../../../src/plugins/process-manager/tree/processTree";

const node = (extra: Partial<FormNode>): FormNode => ({ form_id: "f-1", form_label: "F", active: true, ...extra });
const saved: ProcessTree = { process_id: "t-1", process_value_id: "p-1", process_name: null, current_step: 1, forms: [] };
const fromTemplate: ProcessTree = { ...saved, process_value_id: undefined };

describe("nodeFormRequest", () => {
	it("loads a filled main form of a saved process with its values", () => {
		expect(nodeFormRequest(saved, node({ form_value_id: "v-1", form_position: 0 }))).toEqual({ kind: "form", template: false, pid: "p-1", formId: "f-1" });
	});

	it("loads a main form that is not filled in yet from the template", () => {
		expect(nodeFormRequest(saved, node({ form_position: 1 }))).toEqual({ kind: "form", template: true, pid: "t-1", formId: "f-1" });
	});

	it("loads every main form of a new process from the template", () => {
		expect(nodeFormRequest(fromTemplate, node({ form_position: 0 }))).toEqual({ kind: "form", template: true, pid: "t-1", formId: "f-1" });
	});

	it("loads a provisional entry from the template, though it has a form_value_id", () => {
		expect(nodeFormRequest(saved, node({ form_id: "f-child", form_value_id: "v-new", parent_form_value_id: "v-1", provisional: true }))).toEqual({
			kind: "form",
			template: true,
			pid: "t-1",
			formId: "f-child",
		});
	});

	it("loads an entry with process, form, parent, and its own id", () => {
		expect(nodeFormRequest(saved, node({ form_id: "f-child", form_value_id: "v-e", parent_form_value_id: "v-1" }))).toEqual({
			kind: "entry",
			pid: "p-1",
			formId: "f-child",
			parentFormValueId: "v-1",
			formValueId: "v-e",
		});
	});
});
