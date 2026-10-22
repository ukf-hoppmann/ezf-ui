import AddCircleIcon from "@mui/icons-material/AddCircle";
import { Button, Menu, MenuItem, type ButtonProps } from "@mui/material";
import { useState, type ReactNode } from "react";
import { useTranslation } from "react-i18next";
import { useGetTemplatesQuery } from "./api";
import { processName } from "./processLabel";
import { processManagerTestIds } from "./testIds";
import type { Process } from "./types";

export type TemplatePickerProps = {
	/** Gets the chosen template. */
	onSelect(template: Process): void;
	/** The text of the button; „Neuer Prozess“ if missing. */
	label?: ReactNode;
	variant?: ButtonProps["variant"];
	disabled?: boolean;
	/** Stretches the button over the width of its container. */
	fullWidth?: boolean;
	/** The test id of the button, when more than one picker is on a page; `templatePickerButton` if missing. */
	buttonTestId?: string;
};

/**
 * A button that opens the list of the templates and hands the chosen one to
 * `onSelect`. It knows nothing of the address or of the patient, so the page
 * „Prozesse“ makes a new process from the template and the process overview
 * (STORY-015) can pick the template of its table. The templates are loaded with
 * the first rendering and shared through the cache of the plugin's API.
 */
export function TemplatePicker({ onSelect, label, variant = "outlined", disabled = false, fullWidth = false, buttonTestId = processManagerTestIds.templatePickerButton }: TemplatePickerProps) {
	const { t } = useTranslation("process-manager");
	const { data: templates, isError } = useGetTemplatesQuery();
	const [anchor, setAnchor] = useState<HTMLElement | null>(null);

	const choose = (template: Process) => {
		setAnchor(null);
		onSelect(template);
	};
	const notice = isError ? t("templatePicker.error") : !templates ? t("templatePicker.loading") : templates.length === 0 ? t("templatePicker.empty") : undefined;

	return (
		<>
			<Button
				variant={variant}
				startIcon={<AddCircleIcon />}
				disabled={disabled}
				fullWidth={fullWidth}
				onClick={(event) => setAnchor(event.currentTarget)}
				aria-haspopup="menu"
				aria-expanded={anchor !== null}
				data-testid={buttonTestId}
			>
				{label ?? t("templatePicker.button")}
			</Button>
			<Menu anchorEl={anchor} open={anchor !== null} onClose={() => setAnchor(null)}>
				{notice !== undefined ? (
					<MenuItem disabled data-testid={processManagerTestIds.templatePickerNotice}>
						{notice}
					</MenuItem>
				) : (
					templates!.map((template) => (
						<MenuItem key={template.process_id} onClick={() => choose(template)} data-testid={processManagerTestIds.templatePickerOption(template.process_id)}>
							{processName(template, t)}
						</MenuItem>
					))
				)}
			</Menu>
		</>
	);
}
