import { describe, expect, it } from "vitest";
import { resolveFormSelection } from "../../../../../src/plugins/process-manager/form/formSelection";
import type { FormNode, ProcessTree } from "../../../../../src/plugins/process-manager/tree/processTree";

const main = (form_id: string, form_position: number, extra: Partial<FormNode> = {}): FormNode => ({ form_id, form_position, form_label: form_id, active: true, ...extra });
const entry: FormNode = { form_id: "f-child", form_value_id: "v-1", parent_form_value_id: "v-a", form_label: "Eintrag", active: true };
const first = main("f-a", 0, { form_value_id: "v-a", form_fields: [{ field_id: "sub", field_label: "Sub", field_type: "form", active: true, child_form_id: "f-child", field_options: [], child_forms: [entry] }] });
const second = main("f-b", 2);
const tree = (current_step: number, forms: FormNode[] = [first, second]): ProcessTree => ({ process_id: "t-1", process_value_id: "p-1", process_name: null, current_step, forms });

describe("resolveFormSelection", () => {
	it("takes the node of the address: a main form by form_id, an entry by form_value_id", () => {
		expect(resolveFormSelection(tree(1), "f-b")).toEqual({ status: "found", node: second });
		expect(resolveFormSelection(tree(1), "v-1")).toEqual({ status: "found", node: entry });
	});

	it("reports a key of the address the tree does not have", () => {
		expect(resolveFormSelection(tree(1), "f-gone")).toEqual({ status: "unknown", key: "f-gone" });
	});

	it("without a key takes the main form of current_step (form_position = current_step - 1)", () => {
		expect(resolveFormSelection(tree(3), undefined)).toEqual({ status: "found", node: second });
	});

	it("without a key takes the first main form when the form of current_step is not in the tree (inactive) or missing", () => {
		expect(resolveFormSelection(tree(2), undefined)).toEqual({ status: "found", node: first });
		expect(resolveFormSelection(tree(0), undefined)).toEqual({ status: "found", node: first });
	});

	it("has nothing to choose in a process without forms", () => {
		expect(resolveFormSelection(tree(1, []), undefined)).toEqual({ status: "none" });
		expect(resolveFormSelection(tree(1, []), "f-a")).toEqual({ status: "unknown", key: "f-a" });
	});
});
