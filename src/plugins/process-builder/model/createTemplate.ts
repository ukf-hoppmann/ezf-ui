import { v4 as uuid } from "uuid";
import type { EnumOption, FieldType } from "../../process-manager";
import type { Template, TemplateField, TemplateForm } from "./types";

export function newEnumOption(text: string): EnumOption {
	return { id: uuid(), option: text, position: 0, active: true };
}

export function newForm(label = ""): TemplateForm {
	return { form_id: uuid(), form_name: "", form_label: label, form_position: 0, active: true, form_fields: [] };
}

/** A new field; a subform field comes with its empty subform, labelled like the field. */
export function newField(type: FieldType, label = ""): TemplateField {
	return {
		field_id: uuid(),
		field_name: "",
		field_label: label,
		field_type: type,
		field_order: 0,
		active: true,
		field_options: [],
		enum_options: [],
		child_forms: type === "form" ? [newForm(label)] : [],
	};
}

/** A new template: an empty name and one empty main form. */
export function newTemplate(): Template {
	return { process_id: uuid(), process_name: "", forms: [newForm()] };
}
