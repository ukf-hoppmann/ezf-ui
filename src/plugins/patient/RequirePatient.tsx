import { Box, CircularProgress, Typography } from "@mui/material";
import type { ReactNode } from "react";
import { useTranslation } from "react-i18next";
import { patientTestIds } from "./testIds";
import { useCurrentPatient } from "./useCurrentPatient";

/**
 * Shows `children` only while a patient is selected and loaded. In every other
 * state it shows the same message everywhere: a loading indicator, “no patient
 * selected” (with a hint to the search), “not found”, or “could not be loaded”.
 */
export function RequirePatient({ children }: { children: ReactNode }) {
	const { t } = useTranslation("patient");
	const { status } = useCurrentPatient();

	if (status === "found") return children;
	if (status === "loading") {
		return (
			<Box data-testid={patientTestIds.requirePatientMessage("loading")} sx={{ p: 2, display: "flex", alignItems: "center", gap: 2 }}>
				<CircularProgress size={20} aria-label={t("requirePatient.loading")} />
				<Typography>{t("requirePatient.loading")}</Typography>
			</Box>
		);
	}
	return (
		<Box data-testid={patientTestIds.requirePatientMessage(status)} sx={{ p: 2 }}>
			<Typography variant="h6" component="p">
				{t(`requirePatient.${status}.title`)}
			</Typography>
			{status === "none" && <Typography color="text.secondary">{t("requirePatient.none.hint")}</Typography>}
		</Box>
	);
}
