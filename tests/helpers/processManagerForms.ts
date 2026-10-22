import type { FieldOption, FieldOptionType, FieldType, Form, FormField } from "../../src/plugins/process-manager/types";

export const option = (type: FieldOptionType, active = true): FieldOption => ({ id: `o-${type}`, option: type, active });

export const field = (id: string, type: FieldType, extra: Partial<FormField> = {}): FormField => ({
	field_id: id,
	field_name: id,
	field_label: `Label ${id}`,
	field_type: type,
	field_order: 0,
	field_value: null,
	active: true,
	...extra,
});

export const form = (...fields: FormField[]): Form => ({
	form_id: "f-1",
	form_name: "form",
	form_label: "Form",
	form_position: 0,
	active: true,
	created_at: "2026-10-22 10:00:00",
	form_fields: fields,
});
