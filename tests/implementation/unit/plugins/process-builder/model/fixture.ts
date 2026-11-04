import type { Template, TemplateField, TemplateForm } from "../../../../../../src/plugins/process-builder/model/types";

/** A field with fixed ids for the tests. */
export function field(id: string, label: string, order: number, extra: Partial<TemplateField> = {}): TemplateField {
	return {
		field_id: id,
		field_name: "",
		field_label: label,
		field_type: "str",
		field_order: order,
		active: true,
		field_options: [],
		enum_options: [],
		child_forms: [],
		...extra,
	};
}

export function form(id: string, label: string, position: number, fields: TemplateField[] = [], extra: Partial<TemplateForm> = {}): TemplateForm {
	return { form_id: id, form_name: "", form_label: label, form_position: position, active: true, form_fields: fields, ...extra };
}

/** A subform field with its subform. */
export function subformField(id: string, label: string, order: number, childId: string, fields: TemplateField[] = [], extra: Partial<TemplateField> = {}) {
	return field(id, label, order, { field_type: "form", child_forms: [form(childId, label, 0, fields)], ...extra });
}

/**
 * P: form A (a1, a2, sub s1 -> S1 (x1, deep d1 -> D1 (y1))), form B (b1).
 */
export function sample(): Template {
	return {
		process_id: "p",
		process_name: "P",
		forms: [
			form("A", "A", 0, [
				field("a1", "a1", 0),
				field("a2", "a2", 1),
				subformField("s1", "s1", 2, "S1", [field("x1", "x1", 0), subformField("d1", "d1", 1, "D1", [field("y1", "y1", 0)])]),
			]),
			form("B", "B", 1, [field("b1", "b1", 0)]),
		],
	};
}
