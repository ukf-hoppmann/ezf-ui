import { TextField } from "@mui/material";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import type { ProblemReason } from "./model/validate";
import { useProcessBuilderSettings } from "./settings";

/**
 * A name of the template or of a form that looks like a title and is edited in
 * place: the input has no frame until the pointer is over it or it has the
 * focus. The separator that joins the names cannot be typed in (spec
 * STORY-017, section 5.5); a problem found on saving is shown at the title.
 * The hint about the separator is shown only while the title has the focus.
 * An empty title shows its name as a placeholder, so that one sees where to
 * type (without it the borderless input would be invisible).
 */
export function EditableTitle({
	label,
	value,
	onChange,
	problem,
	testId,
	variant = "h6",
}: {
	/** The accessible name of the input; shown as the placeholder while the title is empty. */
	label: string;
	value: string;
	onChange(value: string): void;
	problem?: ProblemReason;
	testId: string;
	variant?: "h5" | "h6";
}) {
	const { t } = useTranslation("process-builder");
	const { nameSeparator } = useProcessBuilderSettings();
	const [focused, setFocused] = useState(false);
	const helperText = problem ? t(`problem.${problem}`, { separator: nameSeparator }) : focused ? t("separatorHint", { separator: nameSeparator }) : undefined;
	return (
		<TextField
			value={value}
			placeholder={label}
			error={problem !== undefined}
			helperText={helperText}
			onChange={(event) => {
				if (!event.target.value.includes(nameSeparator)) onChange(event.target.value);
			}}
			onFocus={() => setFocused(true)}
			onBlur={() => setFocused(false)}
			slotProps={{
				htmlInput: { "data-testid": testId, "aria-label": label },
				input: {
					sx: (theme) => ({
						...theme.typography[variant],
						"& fieldset": { borderColor: "transparent" },
						"&:hover fieldset": { borderColor: theme.palette.divider },
						"& input::placeholder": { color: theme.palette.text.secondary, opacity: 1, fontStyle: "italic" },
					}),
				},
			}}
			size="small"
			fullWidth
		/>
	);
}
