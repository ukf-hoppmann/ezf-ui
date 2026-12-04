import { useTranslation } from "react-i18next";
import { hasOption } from "./fieldOptions";
import { processManagerTestIds } from "../testIds";
import type { FieldError, FormField } from "../types";

/**
 * What every field shares: label, required mark, error and its text, size, and
 * test ids, and that the field is disabled when it is read only. The fields
 * spread it into their `TextField`, so they look alike.
 */
export function useFieldFrame(field: FormField, error: FieldError | undefined, readOnly = false) {
	const { t } = useTranslation("process-manager");
	return {
		size: "small" as const,
		disabled: readOnly,
		fullWidth: true,
		label: field.field_label,
		required: hasOption(field, "required_field"),
		error: error !== undefined,
		helperText: error ? t(`form.errors.${error}`) : undefined,
		slotProps: {
			htmlInput: { "data-testid": processManagerTestIds.formField(field.field_id) },
			formHelperText: { "data-testid": processManagerTestIds.formFieldError(field.field_id) },
			inputLabel: { shrink: true },
		},
	};
}
