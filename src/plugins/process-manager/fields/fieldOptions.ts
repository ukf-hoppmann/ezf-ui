import type { FieldOptionType, FormField } from "../types";

/** Whether the field has the option and it is active. */
export const hasOption = (field: FormField, type: FieldOptionType): boolean =>
	field.field_options?.some((option) => option.option === type && option.active) ?? false;
