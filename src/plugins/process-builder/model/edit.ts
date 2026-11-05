import { v4 as uuid } from "uuid";
import type { EnumOption, FieldOptionType } from "../../process-manager";
import { newField } from "./createTemplate";
import { isOptionOn } from "./fieldInfo";
import { reposition } from "./position";
import { activeEnumOptions, activeFields, activeForms, findField, findForm, formOfField, isFormInsideField, isFormWithin } from "./query";
import type { Template, TemplateField, TemplateForm } from "./types";

// Every function takes a template and returns a new one; ids name the elements.
// Nothing is deleted: removing sets `active: false`.

/** Applies the changes bottom-up to every form and field; a callback returns its input when the id does not match. */
function mapTemplate(template: Template, onForm: (form: TemplateForm) => TemplateForm, onField: (field: TemplateField) => TemplateField): Template {
	const mapForm = (form: TemplateForm): TemplateForm =>
		onForm({ ...form, form_fields: form.form_fields.map((field) => onField({ ...field, child_forms: field.child_forms.map(mapForm) })) });
	return { ...template, forms: template.forms.map(mapForm) };
}

function updateForm(template: Template, formId: string, change: (form: TemplateForm) => TemplateForm): Template {
	if (!findForm(template, formId)) throw new Error(`unknown form '${formId}'`);
	return mapTemplate(template, (form) => (form.form_id === formId ? change(form) : form), (field) => field);
}

function updateField(template: Template, fieldId: string, change: (field: TemplateField) => TemplateField): Template {
	if (!findField(template, fieldId)) throw new Error(`unknown field '${fieldId}'`);
	return mapTemplate(template, (form) => form, (field) => (field.field_id === fieldId ? change(field) : field));
}

const formPosition = { key: (form: TemplateForm) => form.form_id, position: (form: TemplateForm) => form.form_position, withPosition: (form: TemplateForm, form_position: number) => ({ ...form, form_position }) };
const fieldOrder = { key: (field: TemplateField) => field.field_id, position: (field: TemplateField) => field.field_order, withPosition: (field: TemplateField, field_order: number) => ({ ...field, field_order }) };
const optionPosition = { key: (option: EnumOption) => option.id, position: (option: EnumOption) => option.position, withPosition: (option: EnumOption, position: number) => ({ ...option, position }) };

/** Moves `item` to `index` among `sequence` (clamped); the item may be new. */
function placed<T>(sequence: readonly T[], item: T, index: number | undefined, same: (left: T, right: T) => boolean): T[] {
	const rest = sequence.filter((other) => !same(other, item));
	const at = index === undefined ? rest.length : Math.max(0, Math.min(index, rest.length));
	return [...rest.slice(0, at), item, ...rest.slice(at)];
}

export const renameTemplate = (template: Template, name: string): Template => ({ ...template, process_name: name });

function requireMainForm(template: Template, formId: string): TemplateForm {
	const form = template.forms.find((candidate) => candidate.form_id === formId);
	if (!form) {
		if (findForm(template, formId)) throw new Error(`'${formId}' is not a main form`);
		throw new Error(`unknown form '${formId}'`);
	}
	return form;
}

/** Adds a main form behind all others. */
export function addMainForm(template: Template, form: TemplateForm): Template {
	return insertMainForm(template, form);
}

/** Inserts a new main form at an index among the active main forms (at the end without an index, clamped). */
export function insertMainForm(template: Template, form: TemplateForm, index?: number): Template {
	return { ...template, forms: reposition(template.forms, placed(activeForms(template.forms), form, index, (a, b) => a.form_id === b.form_id), formPosition) };
}

export function renameMainForm(template: Template, formId: string, label: string): Template {
	requireMainForm(template, formId);
	return updateForm(template, formId, (form) => ({ ...form, form_label: label }));
}

/** Removes a main form by deactivating it; its fields stay with it. */
export function removeForm(template: Template, formId: string): Template {
	requireMainForm(template, formId);
	return updateForm(template, formId, (form) => ({ ...form, active: false }));
}

export function restoreForm(template: Template, formId: string): Template {
	requireMainForm(template, formId);
	return updateForm(template, formId, (form) => ({ ...form, active: true }));
}

/** Moves a main form to an index among the active main forms. */
export function reorderForm(template: Template, formId: string, index: number): Template {
	const form = requireMainForm(template, formId);
	return { ...template, forms: reposition(template.forms, placed(activeForms(template.forms), form, index, (a, b) => a.form_id === b.form_id), formPosition) };
}

/** Inserts a field at an index among the active fields of a form (at the end without an index). */
export function insertField(template: Template, formId: string, field: TemplateField, index?: number): Template {
	return updateForm(template, formId, (form) => ({
		...form,
		form_fields: reposition(form.form_fields, placed(activeFields(form), field, index, (a, b) => a.field_id === b.field_id), fieldOrder),
	}));
}

/** Moves a field to an index among the active fields of its form. */
export function reorderField(template: Template, fieldId: string, index: number): Template {
	const form = formOfField(template, fieldId);
	const field = findField(template, fieldId);
	if (!form || !field) throw new Error(`unknown field '${fieldId}'`);
	return updateForm(template, form.form_id, (current) => ({
		...current,
		form_fields: reposition(current.form_fields, placed(activeFields(current), field, index, (a, b) => a.field_id === b.field_id), fieldOrder),
	}));
}

/** Sets the label of a field; the subform of a subform field is labelled like it. */
export function setFieldLabel(template: Template, fieldId: string, label: string): Template {
	return updateField(template, fieldId, (field) => ({
		...field,
		field_label: label,
		child_forms: field.child_forms.map((child) => ({ ...child, form_label: label })),
	}));
}

function withOption(field: TemplateField, option: FieldOptionType, change: (existing: TemplateField["field_options"][number]) => TemplateField["field_options"][number], create: boolean): TemplateField {
	const found = field.field_options.some((candidate) => candidate.option === option);
	if (found) return { ...field, field_options: field.field_options.map((candidate) => (candidate.option === option ? change(candidate) : candidate)) };
	if (!create) return field;
	return { ...field, field_options: [...field.field_options, change({ id: uuid(), option, active: false })] };
}

/** Switches an option of a field (required, unique, …) on or off; it is created on first use. */
export function setFieldOption(template: Template, fieldId: string, option: FieldOptionType, enabled: boolean): Template {
	return updateField(template, fieldId, (field) => withOption(field, option, (existing) => ({ ...existing, active: enabled }), enabled));
}

/** The preset of a bool field: yes, no, or none. */
export function setBoolPreset(template: Template, fieldId: string, preset: "yes" | "no" | "none"): Template {
	return setFieldOption(setFieldOption(template, fieldId, "bool_preset_true", preset === "yes"), fieldId, "bool_preset_false", preset === "no");
}

/** The latest allowed date of a date field: a date, `today`, or none. */
export function setMaxDate(template: Template, fieldId: string, value: string | undefined): Template {
	return updateField(template, fieldId, (field) => {
		const copy = { ...field };
		if (value === undefined) delete copy.restriction_dateField_min_date;
		else copy.restriction_dateField_min_date = value;
		return copy;
	});
}

/**
 * The fields of the subform whose values form the label of an entry, in the
 * order given. A field that was chosen before and is not any more moves to the
 * inactive values (nothing is deleted); an empty choice switches the option off.
 */
export function setChildLabelFields(template: Template, fieldId: string, chosen: readonly string[]): Template {
	return updateField(template, fieldId, (field) => {
		const previous = field.field_options.find((candidate) => candidate.option === "child_formvalue_label")?.value;
		const known = [...(previous?.active ?? []), ...(previous?.inactive ?? [])];
		const value = { active: [...chosen], inactive: [...new Set(known)].filter((id) => !chosen.includes(id)) };
		return withOption(field, "child_formvalue_label", (existing) => ({ ...existing, active: chosen.length > 0, value }), chosen.length > 0);
	});
}

/** Adds a choice to an enum field behind the others. */
export function addEnumOption(template: Template, fieldId: string, option: EnumOption): Template {
	return updateField(template, fieldId, (field) => ({ ...field, enum_options: reposition(field.enum_options, [...activeEnumOptions(field), option], optionPosition) }));
}

function updateOption(template: Template, fieldId: string, optionId: string, change: (option: EnumOption) => EnumOption): Template {
	return updateField(template, fieldId, (field) => {
		if (!field.enum_options.some((option) => option.id === optionId)) throw new Error(`unknown option '${optionId}'`);
		return { ...field, enum_options: field.enum_options.map((option) => (option.id === optionId ? change(option) : option)) };
	});
}

export const renameEnumOption = (template: Template, fieldId: string, optionId: string, text: string): Template =>
	updateOption(template, fieldId, optionId, (option) => ({ ...option, option: text }));

export const setEnumOptionActive = (template: Template, fieldId: string, optionId: string, active: boolean): Template =>
	updateOption(template, fieldId, optionId, (option) => ({ ...option, active }));

/** Moves a choice to an index among the active choices. */
export function reorderEnumOption(template: Template, fieldId: string, optionId: string, index: number): Template {
	return updateField(template, fieldId, (field) => {
		const option = field.enum_options.find((candidate) => candidate.id === optionId);
		if (!option) throw new Error(`unknown option '${optionId}'`);
		return { ...field, enum_options: reposition(field.enum_options, placed(activeEnumOptions(field), option, index, (a, b) => a.id === b.id), optionPosition) };
	});
}

const setActive = (field: TemplateField, active: boolean): TemplateField => ({
	...field,
	active,
	child_forms: field.child_forms.map((child) => ({ ...child, active })),
});

/** Removes a field by deactivating it; its subform goes with it and returns with it. */
export const removeField = (template: Template, fieldId: string): Template => updateField(template, fieldId, (field) => setActive(field, false));

export const restoreField = (template: Template, fieldId: string): Template => updateField(template, fieldId, (field) => setActive(field, true));

/**
 * Moves a field into another form, reactivating it: to the end, or to an index
 * among the active fields of the target. A subform field takes its subform
 * along. Throws if the target is not active, or is the field's own subform or
 * below it. Returns the template itself if an active field is in the target
 * already and no index is given; a removed field of the target is restored.
 */
export function moveField(template: Template, fieldId: string, targetFormId: string, index?: number): Template {
	const field = findField(template, fieldId);
	if (!field) throw new Error(`unknown field '${fieldId}'`);
	const target = findForm(template, targetFormId);
	if (!target) throw new Error(`unknown form '${targetFormId}'`);
	if (!target.active) throw new Error(`the form '${targetFormId}' is not active`);
	if (isFormInsideField(template, targetFormId, fieldId)) throw new Error(`a field cannot be moved inside itself ('${fieldId}' to '${targetFormId}')`);
	const source = formOfField(template, fieldId)!;
	if (source.form_id === targetFormId && field.active && index === undefined) return template;

	const moved = setActive(field, true);
	const without = updateForm(template, source.form_id, (form) => ({ ...form, form_fields: form.form_fields.filter((candidate) => candidate.field_id !== fieldId) }));
	return insertField(without, targetFormId, moved, index);
}

/** Deletes a field for good, with its subform; for an element that was never saved (a saved one is only removed). */
export function discardField(template: Template, fieldId: string): Template {
	const form = formOfField(template, fieldId);
	if (!form) throw new Error(`unknown field '${fieldId}'`);
	return updateForm(template, form.form_id, (current) => ({ ...current, form_fields: current.form_fields.filter((candidate) => candidate.field_id !== fieldId) }));
}

/** Deletes a main form for good, with its fields; for a form that was never saved (a saved one is only removed). */
export function discardForm(template: Template, formId: string): Template {
	requireMainForm(template, formId);
	return { ...template, forms: template.forms.filter((form) => form.form_id !== formId) };
}

/**
 * Turns a main form into a subform field of another form: the form keeps its
 * ids and everything below it, gets active, and hangs below a new subform
 * field (new id, labelled like the form) at the end of the target or at an
 * index among its active fields. Throws if the target is not active, or is
 * the form itself or lies below it, or if the form is not a main form.
 */
export function formToField(template: Template, formId: string, targetFormId: string, index?: number): Template {
	const form = requireMainForm(template, formId);
	const target = findForm(template, targetFormId);
	if (!target) throw new Error(`unknown form '${targetFormId}'`);
	if (isFormWithin(template, targetFormId, formId)) throw new Error(`a form cannot be moved inside itself ('${formId}' to '${targetFormId}')`);
	if (!target.active) throw new Error(`the form '${targetFormId}' is not active`);

	const created = newField("form", form.form_label);
	const field: TemplateField = { ...created, child_forms: [{ ...form, active: true }] };
	return insertField(discardForm(template, formId), targetFormId, field, index);
}

/**
 * Turns a subform field with the option for a single entry into a main form:
 * its subform keeps its ids and everything below it, gets active, takes the
 * label of the field, and becomes a main form at an index among the active
 * main forms (the end without one). The field stays in its form, inactive and
 * without a subform. Throws for any other field.
 */
export function fieldToForm(template: Template, fieldId: string, index?: number): Template {
	const field = findField(template, fieldId);
	if (!field) throw new Error(`unknown field '${fieldId}'`);
	const child = field.child_forms[0];
	if (field.field_type !== "form" || !child) throw new Error(`'${fieldId}' is not a subform field`);
	if (!isOptionOn(field, "single_child_formvalue")) throw new Error(`'${fieldId}' does not hold a single entry`);

	const remainder: TemplateField = { ...field, active: false, child_forms: [] };
	delete remainder.child_form_id;
	const withRemainder = updateField(template, fieldId, () => remainder);
	return insertMainForm(withRemainder, { ...child, active: true, form_label: field.field_label }, index);
}
