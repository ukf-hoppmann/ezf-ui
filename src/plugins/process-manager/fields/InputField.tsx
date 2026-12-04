import { TextField } from "@mui/material";
import { maxDate, parseInput } from "./fieldInput";
import type { FieldComponentProps } from "./fieldRegister";
import type { FieldType } from "../types";
import { useFieldFrame } from "./useFieldFrame";

/** The `type` of the HTML input for each field type this component serves. */
const inputTypes: Partial<Record<FieldType, string>> = {
	integer: "number",
	float: "number",
	date: "date",
	datetime: "datetime-local",
};

/**
 * The field for text, integers, decimal numbers, dates, and dates with a time:
 * a text input that differs only in its HTML type and in what it takes over
 * (`parseInput`). An input that is no value of the type changes nothing.
 */
export function InputField({ field, error, onChange, onFocus, onBlur, readOnly }: FieldComponentProps) {
	const frame = useFieldFrame(field, error, readOnly);
	const max = field.field_type === "date" ? maxDate(field) : undefined;
	return (
		<TextField
			{...frame}
			type={inputTypes[field.field_type]}
			multiline={field.field_type === "str"}
			value={field.field_value ?? ""}
			onFocus={onFocus}
			onBlur={onBlur}
			onChange={(event) => {
				const value = parseInput(field.field_type, event.target.value);
				if (value !== undefined) onChange(value);
			}}
			slotProps={{ ...frame.slotProps, htmlInput: { ...frame.slotProps.htmlInput, max } }}
		/>
	);
}
