import { TextField } from "@mui/material";
import { useTranslation } from "react-i18next";
import type { ProblemReason } from "../model/validate";
import { useProcessBuilderSettings } from "../properties/settings";

/**
 * A name of the template or of a form that looks like a title and is edited in
 * place: the input has no frame until the pointer is over it or it has the
 * focus. The separator that joins the names cannot be typed in (spec
 * STORY-017, section 5.5); a problem found on saving is shown at the title (nothing else appears below it, so the page does not jump while typing).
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
	autoFocus = false,
	onFinish,
}: {
	/** The accessible name of the input; shown as the placeholder while the title is empty. */
	label: string;
	value: string;
	onChange(value: string): void;
	problem?: ProblemReason;
	testId: string;
	variant?: "h5" | "h6";
	/** Puts the cursor in the input when it appears (a title that is opened by a click). */
	autoFocus?: boolean;
	/** Called when the input loses the focus or Enter is pressed. */
	onFinish?(): void;
}) {
	const { t } = useTranslation("process-builder");
	const { nameSeparator } = useProcessBuilderSettings();
	const helperText = problem ? t(`problem.${problem}`, { separator: nameSeparator }) : undefined;
	return (
		<TextField
			value={value}
			placeholder={label}
			error={problem !== undefined}
			helperText={helperText}
			onChange={(event) => {
				if (!event.target.value.includes(nameSeparator)) onChange(event.target.value);
			}}
			autoFocus={autoFocus}
			onBlur={onFinish}
			onKeyDown={(event) => {
				if (event.key === "Enter" || event.key === "Escape") onFinish?.();
			}}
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
