import type { ComponentType } from "react";
import { ChoiceField } from "./ChoiceField";
import { InputField } from "./InputField";
import { SubformField } from "./SubformField";
import type { FieldError, FieldType, FieldValue, FormField } from "../types";

/** What a field component gets: the field, the error to show (none while it should not show one), and what it reports. */
export interface FieldComponentProps {
	field: FormField;
	error?: FieldError;
	/** The new value the user gave: `null` for empty. Called only for valid input of the type. */
	onChange(value: FieldValue): void;
	onFocus(): void;
	onBlur(): void;
	/** The field only shows its value: it is disabled and offers nothing that changes data. */
	readOnly?: boolean;
}

export type FieldComponent = ComponentType<FieldComponentProps>;

/**
 * The component of each field type. A new type that can be filled in needs only
 * an entry here. A type without an entry is not shown.
 */
export const fieldRegister: Partial<Record<FieldType, FieldComponent>> = {
	str: InputField,
	integer: InputField,
	float: InputField,
	date: InputField,
	datetime: InputField,
	enum: ChoiceField,
	bool: ChoiceField,
	form: SubformField,
};
