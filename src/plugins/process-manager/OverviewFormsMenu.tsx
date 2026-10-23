import ExpandMoreIcon from "@mui/icons-material/ExpandMore";
import ViewColumnIcon from "@mui/icons-material/ViewColumn";
import { Button, Checkbox, Divider, ListItemIcon, ListItemText, Menu, MenuItem } from "@mui/material";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { formLabel, type FormVisibilityProps } from "./overviewForms";
import { processManagerTestIds } from "./testIds";

/**
 * Variant B for showing and hiding the forms: one button „Formulare · n von m“
 * that opens a menu with a check box for each form and „Alle anzeigen“. It needs
 * the least room and does not grow with the number of forms, but the state sits
 * behind a click.
 */
export function OverviewFormsMenu({ forms, hiddenFormIds, onToggle, onShowAll }: FormVisibilityProps) {
	const { t } = useTranslation("process-manager");
	const [anchor, setAnchor] = useState<HTMLElement | null>(null);
	const shown = forms.filter((form) => !hiddenFormIds.has(form.form_id)).length;

	return (
		<>
			<Button
				variant="outlined"
				startIcon={<ViewColumnIcon />}
				endIcon={<ExpandMoreIcon />}
				onClick={(event) => setAnchor(event.currentTarget)}
				aria-haspopup="menu"
				aria-expanded={anchor !== null}
				data-testid={processManagerTestIds.overviewFormsMenuButton}
			>
				{t("overview.forms.menu", { shown, total: forms.length })}
			</Button>
			<Menu anchorEl={anchor} open={anchor !== null} onClose={() => setAnchor(null)}>
				{forms.map((form) => (
					<MenuItem key={form.form_id} onClick={() => onToggle(form.form_id)} data-testid={processManagerTestIds.overviewFormsMenuItem(form.form_id)}>
						<ListItemIcon>
							<Checkbox edge="start" size="small" checked={!hiddenFormIds.has(form.form_id)} tabIndex={-1} disableRipple />
						</ListItemIcon>
						<ListItemText>{formLabel(form)}</ListItemText>
					</MenuItem>
				))}
				<Divider />
				<MenuItem onClick={onShowAll} disabled={shown === forms.length} data-testid={processManagerTestIds.overviewFormsShowAll}>
					<ListItemText>{t("overview.forms.showAll")}</ListItemText>
				</MenuItem>
			</Menu>
		</>
	);
}
