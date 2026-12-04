import type { FormNode, ProcessTree, SubformNode } from "./processTree";
import type { EnumOption, FieldOption, FieldType, Form, FormField } from "../types";

/** A field in the answer of `getTreeByProcessId`: all fields of a form are there, a subform field carries its subform in `child_forms`. */
export interface TemplateFieldAnswer {
	field_id: string;
	field_label: string;
	field_name?: string | null;
	field_type: FieldType;
	field_order?: number;
	active?: boolean | null;
	field_options?: FieldOption[] | null;
	enum_options?: EnumOption[] | null;
	child_form_id?: string;
	child_forms?: TemplateFormAnswer[] | null;
}

/** A form in the answer of `getTreeByProcessId`. */
export interface TemplateFormAnswer {
	form_id: string;
	form_label?: string | null;
	form_name?: string | null;
	form_position: number;
	active?: boolean | null;
	form_fields?: TemplateFieldAnswer[] | null;
}

/** The answer of `getTreeByProcessId`: one template with its forms and fields, recursively. */
export interface TemplateTreeAnswer {
	process_id: string;
	process_name: string | null;
	current_step: number;
	forms: TemplateFormAnswer[];
}

const isActive = (item: { active?: boolean | null }) => item.active !== false;
const byPosition = (a: TemplateFormAnswer, b: TemplateFormAnswer) => a.form_position - b.form_position;
const activeMainForms = (answer: TemplateTreeAnswer) => answer.forms.filter(isActive).sort(byPosition);

function subformOf(field: TemplateFieldAnswer): SubformNode {
	return { field_id: field.field_id, field_label: field.field_label, field_type: "form", active: true, child_form_id: field.child_form_id, field_options: field.field_options ?? [] };
}

function nodeOf(form: TemplateFormAnswer): FormNode {
	const subforms = (form.form_fields ?? []).filter((field) => field.field_type === "form" && isActive(field)).map(subformOf);
	return { form_id: form.form_id, form_label: form.form_label ?? form.form_name ?? "", form_position: form.form_position, active: true, form_fields: subforms.length > 0 ? subforms : undefined };
}

/**
 * The skeleton of a template (also of a new process) from the answer of
 * `getTreeByProcessId`: the active main forms by position with their subform
 * fields. The subform inside a subform field is the template of the entries
 * and not an entry, so the fields get no `child_forms`.
 */
export function skeletonOfTemplate(answer: TemplateTreeAnswer): ProcessTree {
	return { process_id: answer.process_id, process_name: answer.process_name, current_step: answer.current_step, forms: activeMainForms(answer).map(nodeOf) };
}

function fieldOf(field: TemplateFieldAnswer): FormField {
	const rest: Partial<TemplateFieldAnswer> = { ...field };
	delete rest.child_forms;
	return { ...(rest as Omit<TemplateFieldAnswer, "child_forms">), field_name: field.field_name ?? "", field_order: field.field_order ?? 0, field_value: null, active: isActive(field), field_options: field.field_options ?? undefined, enum_options: field.enum_options ?? undefined };
}

/**
 * The active main forms of a template by position, each with all its fields:
 * what the columns of the overview are built from. What the backend does not
 * deliver for a template (values, dates) is filled in empty.
 */
export function templateFormsOf(answer: TemplateTreeAnswer): Form[] {
	return activeMainForms(answer).map((form) => ({
		form_id: form.form_id,
		form_name: form.form_name ?? null,
		form_label: form.form_label ?? null,
		form_position: form.form_position,
		active: true,
		created_at: "",
		form_fields: (form.form_fields ?? []).map(fieldOf),
	}));
}
