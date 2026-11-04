import type { Form, FormField, Process } from "../../process-manager";
import { buildNames } from "./names";
import { numberForSave } from "./order";
import type { Template, TemplateField, TemplateForm } from "./types";

/** A process as the backend delivers it; of it the builder keeps id and name. */
export type BackendProcess = Process;

/** A form as the backend delivers it; a subform field carries its subform in `child_forms`, put there by the loader. */
export type BackendForm = Form;

/** A field of the request: all that the template knows, with an empty value as the backend expects it. */
export type RequestField = Omit<TemplateField, "child_forms"> & { field_value: null; child_forms?: RequestForm[] };

/** A form of the request. */
export type RequestForm = Omit<TemplateForm, "form_fields"> & { form_fields: RequestField[] };

/** The body of `persistProcessTemplate`: a list with the one template. */
export type TemplateRequest = { process_id: string; process_name: string; forms: RequestForm[] }[];

/** A copy of `source` without the named properties. */
function without<T extends object, K extends keyof T>(source: T, ...keys: K[]): Omit<T, K> {
	const copy = { ...source };
	for (const key of keys) delete copy[key];
	return copy;
}

// The backend delivers `active: null` for elements that were never switched; they count as active.
const isActive = (active: boolean | null | undefined) => active !== false;

function fieldFromBackend(source: FormField): TemplateField {
	return {
		...without(source, "field_value"),
		active: isActive(source.active),
		field_options: source.field_options ?? [],
		enum_options: source.enum_options ?? [],
		child_forms: (source.child_forms ?? []).map(formFromBackend),
	};
}

function formFromBackend(source: BackendForm): TemplateForm {
	return {
		...without(source, "created_at", "form_value_id", "parent_form_value_id"),
		form_name: source.form_name ?? "",
		form_label: source.form_label ?? "",
		active: isActive(source.active),
		form_fields: (source.form_fields ?? []).map(fieldFromBackend),
	};
}

/**
 * The template from what the backend delivered: the process and its main
 * forms with all fields, inactive ones included (subforms inside their
 * fields). Of the process only id and name are kept, of the forms and fields
 * everything except values and dates, so that what the editor does not know yet
 * (patterns, ids) is sent back unchanged.
 */
export function templateFromBackend(process: BackendProcess, forms: readonly BackendForm[]): Template {
	return { process_id: process.process_id, process_name: process.process_name ?? "", forms: forms.map(formFromBackend) };
}

function fieldToRequest(field: TemplateField): RequestField {
	const { child_forms, ...rest } = field;
	return { ...rest, field_value: null, ...(child_forms.length > 0 ? { child_forms: child_forms.map(formToRequest) } : {}) };
}

function formToRequest(form: TemplateForm): RequestForm {
	return { ...form, form_fields: form.form_fields.map(fieldToRequest) };
}

/**
 * The body of `persistProcessTemplate`: names built from the labels with the
 * separator, the active elements numbered from 0; no dates, the backend sets
 * them. The template is not changed.
 */
export function templateToRequest(template: Template, separator: string): TemplateRequest {
	const ready = numberForSave(buildNames(template, separator));
	return [{ process_id: ready.process_id, process_name: ready.process_name, forms: ready.forms.map(formToRequest) }];
}
