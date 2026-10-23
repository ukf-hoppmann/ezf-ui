import CheckIcon from "@mui/icons-material/Check";
import { Box, Chip, Typography } from "@mui/material";
import { useTranslation } from "react-i18next";
import { formLabel, type FormVisibilityProps } from "./overviewForms";
import { processManagerTestIds } from "./testIds";

/**
 * Variant A for showing and hiding the forms: a chip for each form behind the
 * word „Formulare“. A filled chip with a check shows the columns of its form,
 * an outlined one hides them; the state reads at a glance, one click changes it,
 * and the chips wrap into the next line.
 */
export function OverviewFormChips({ forms, hiddenFormIds, onToggle }: FormVisibilityProps) {
	const { t } = useTranslation("process-manager");
	return (
		<Box sx={{ display: "flex", alignItems: "center", flexWrap: "wrap", gap: 1 }}>
			<Typography variant="body2" color="text.secondary">
				{t("overview.forms.label")}
			</Typography>
			{forms.map((form) => {
				const shown = !hiddenFormIds.has(form.form_id);
				return (
					<Chip
						key={form.form_id}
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
				);
			})}
		</Box>
	);
}
