import AddCircleIcon from "@mui/icons-material/AddCircle";
import { Button, type ButtonProps } from "@mui/material";
import { useState, type ReactNode } from "react";
import { useTranslation } from "react-i18next";
import { TemplateMenu } from "./TemplateMenu";
import { processManagerTestIds } from "../testIds";
import type { Process } from "../types";

export type TemplatePickerProps = {
	/** Gets the chosen template. */
	onSelect(template: Process): void;
	/** The text of the button; „Neuer Prozess“ if missing. */
	label?: ReactNode;
	/** The icon in front of the text; a plus (new process) if missing, none with `null`. */
	icon?: ReactNode | null;
	/** An icon behind the text, e.g. an arrow for a button that chooses; none if missing. */
	endIcon?: ReactNode;
	variant?: ButtonProps["variant"];
	disabled?: boolean;
	/** Stretches the button over the width of its container. */
	fullWidth?: boolean;
	/** The test id of the button, when more than one picker is on a page; `templatePickerButton` if missing. */
	buttonTestId?: string;
	/** The accessible name of the button, for a button that shows only an icon. */
	"aria-label"?: string;
	/** Styles of the button, e.g. to join it to a field next to it. */
	sx?: ButtonProps["sx"];
};

/**
 * A button that opens the list of the templates and hands the chosen one to
 * `onSelect`. It knows nothing of the address or of the patient, so the page
 * „Prozesse“ makes a new process from the template and the process overview
 * (STORY-015) can pick the template of its table. The templates are loaded with
 * the first rendering and shared through the cache of the plugin's API.
 */
export function TemplatePicker({ onSelect, label, icon, endIcon, variant = "outlined", disabled = false, fullWidth = false, buttonTestId = processManagerTestIds.templatePickerButton, sx, "aria-label": ariaLabel }: TemplatePickerProps) {
	const { t } = useTranslation("process-manager");
	const [anchor, setAnchor] = useState<HTMLElement | null>(null);

	return (
		<>
			<Button
				variant={variant}
				startIcon={icon === undefined ? <AddCircleIcon /> : icon}
				endIcon={endIcon}
				disabled={disabled}
				fullWidth={fullWidth}
				sx={sx}
				onClick={(event) => setAnchor(event.currentTarget)}
				aria-label={ariaLabel}
				aria-haspopup="menu"
				aria-expanded={anchor !== null}
				data-testid={buttonTestId}
			>
				{label ?? t("templatePicker.button")}
			</Button>
			<TemplateMenu anchor={anchor} onClose={() => setAnchor(null)} onSelect={onSelect} />
		</>
	);
}
