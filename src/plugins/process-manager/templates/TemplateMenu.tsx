import { Menu, MenuItem } from "@mui/material";
import { skipToken } from "@reduxjs/toolkit/query";
import { useTranslation } from "react-i18next";
import { useGetTemplatesQuery } from "../api";
import { processName } from "../tree/processLabel";
import { processManagerTestIds } from "../testIds";
import type { Process } from "../types";

export interface TemplateMenuProps {
	/** The element the menu opens below; the menu is closed without one. */
	anchor: HTMLElement | null;
	onClose(): void;
	/** Gets the chosen template; the menu is closed first. */
	onSelect(template: Process): void;
}

/**
 * The menu of the templates a new process can be made from, with a notice
 * while they load, when there are none, and when loading failed. It belongs to
 * no button: `TemplatePicker` opens it from its button, `NewProcessCard` from
 * its template. The templates load when the menu opens, not before.
 */
export function TemplateMenu({ anchor, onClose, onSelect }: TemplateMenuProps) {
	const { t } = useTranslation("process-manager");
	const { data: templates, isError } = useGetTemplatesQuery(anchor ? undefined : skipToken);
	const notice = isError ? t("templatePicker.error") : !templates ? t("templatePicker.loading") : templates.length === 0 ? t("templatePicker.empty") : undefined;

	return (
		<Menu anchorEl={anchor} open={anchor !== null} onClose={onClose}>
			{notice !== undefined ? (
				<MenuItem disabled data-testid={processManagerTestIds.templatePickerNotice}>
					{notice}
				</MenuItem>
			) : (
				templates!.map((template) => (
					<MenuItem
						key={template.process_id}
						onClick={() => {
							onClose();
							onSelect(template);
						}}
						data-testid={processManagerTestIds.templatePickerOption(template.process_id)}
					>
						{processName(template, t)}
					</MenuItem>
				))
			)}
		</Menu>
	);
}
