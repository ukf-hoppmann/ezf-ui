import { Box } from "@mui/material";
import { useMemo, useState } from "react";
import { fieldRegister, type FieldComponent } from "./fieldRegister";
import { replaceFieldValue } from "./replaceFieldValue";
import { processManagerTestIds } from "./testIds";
import type { FieldType, FieldValue, Form, FormField } from "./types";
import { validateForm, type TakenValues } from "./validateForm";

export interface FormViewProps {
	form: Form;
	/** Receives the new form after every input; nothing is written past it. */
	setForm(form: Form): void;
	/** Converts an input into a new form; the default is `replaceFieldValue`. */
	applyChange?(form: Form, field: FormField, value: FieldValue): Form;
	/** The values already given to a unique field; none known when missing. */
	takenValues?: TakenValues;
	/** Called when the user enters a field, e.g. to load the taken values of a unique field. */
	onFieldFocus?(field: FormField): void;
	/** Show the errors of all fields, also of untouched ones (after a failed save). */
	showAllErrors?: boolean;
	/** Replaces the component of a field type for this view only, e.g. `{ form: … }`; the other types keep the one of `fieldRegister`. */
	fieldComponents?: Partial<Record<FieldType, FieldComponent>>;
}

/** The form a set of touched fields belongs to: a different form starts with none touched. */
const identityOf = (form: Form) => `${form.form_id}/${form.form_value_id ?? ""}`;

/**
 * Shows the active fields of a form, ordered by `field_order`, each with the
 * component of its type from `fieldRegister` (or from `fieldComponents`). It holds no form data: the form
 * comes in as a prop, every input is converted with `applyChange` and given
 * to `setForm`. It knows neither store nor backend. A field shows its error
 * once the user changed or left it, or all of them with `showAllErrors`.
 */
export function FormView({ form, setForm, applyChange = replaceFieldValue, takenValues, onFieldFocus, showAllErrors = false, fieldComponents }: FormViewProps) {
	const identity = identityOf(form);
	const [touchedState, setTouchedState] = useState<{ identity: string; ids: ReadonlySet<string> }>({ identity, ids: new Set() });
	const touched = touchedState.identity === identity ? touchedState.ids : new Set<string>();
	const touch = (fieldId: string) =>
		setTouchedState((current) => {
			const ids = current.identity === identity ? current.ids : new Set<string>();
			return ids.has(fieldId) ? current : { identity, ids: new Set(ids).add(fieldId) };
		});
	const { errors } = useMemo(() => validateForm(form, takenValues), [form, takenValues]);
	const components = fieldComponents ? { ...fieldRegister, ...fieldComponents } : fieldRegister;
	const fields = [...(form.form_fields ?? [])].filter((field) => field.active !== false && components[field.field_type]).sort((a, b) => a.field_order - b.field_order);

	return (
		<Box data-testid={processManagerTestIds.formView} sx={{ display: "flex", flexDirection: "column", gap: 2 }}>
			{fields.map((field) => {
				const Component = components[field.field_type]!;
				return (
					<Component
						key={field.field_id}
						field={field}
						error={showAllErrors || touched.has(field.field_id) ? errors[field.field_id] : undefined}
						onChange={(value) => {
							touch(field.field_id);
							setForm(applyChange(form, field, value));
						}}
						onFocus={() => onFieldFocus?.(field)}
						onBlur={() => touch(field.field_id)}
					/>
				);
			})}
		</Box>
	);
}
