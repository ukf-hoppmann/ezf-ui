import CheckIcon from "@mui/icons-material/Check";
import { Box, Chip, Tooltip } from "@mui/material";
import { useTranslation } from "react-i18next";
import { formLabel, type FormVisibilityProps } from "./overviewForms";
import { processManagerTestIds } from "../testIds";

/**
 * Showing and hiding the forms: a chip for each form next to
 * the template picker, without a caption (the group is labelled for screen readers). A filled chip with a check shows the columns of its form,
 * an outlined one hides them; the state reads at a glance, one click changes it,
 * and the chips wrap into the next line.
 */
export function OverviewFormChips({ forms, hiddenFormIds, onToggle }: FormVisibilityProps) {
	const { t } = useTranslation("process-manager");
	return (
		<Box role="group" aria-label={t("overview.forms.label")} sx={{ display: "flex", alignItems: "center", flexWrap: "wrap", gap: 1 }}>
			{forms.map((form) => {
				const shown = !hiddenFormIds.has(form.form_id);
				return (
					<Tooltip key={form.form_id} title={t(shown ? "overview.forms.hide" : "overview.forms.show", { form: formLabel(form) })}>
						<Chip
							label={formLabel(form)}
							size="small"
							color={shown ? "primary" : "default"}
							variant={shown ? "filled" : "outlined"}
							icon={shown ? <CheckIcon /> : undefined}
							clickable
							onClick={() => onToggle(form.form_id)}
							aria-pressed={shown}
							data-testid={processManagerTestIds.overviewFormChip(form.form_id)}
						/>
					</Tooltip>
				);
			})}
		</Box>
	);
}
