import { Box, Typography } from "@mui/material";
import { useEffect, type ReactNode } from "react";
import { useTranslation } from "react-i18next";
import { useReportRequestError } from "../../core";
import { LoadingState } from "../../shared";
import { patientTestIds } from "./testIds";
import { useCurrentPatient } from "./useCurrentPatient";

/**
 * Shows `children` only while a patient is selected and loaded. In every other
 * state it shows the same message everywhere: a loading indicator, “no patient
 * selected” (with a hint to the search), “not found”, a retry button after a
 * failed request (the failure itself is reported as a banner), or “could not
 * be loaded” for several patients with the same PIZ.
 */
export function RequirePatient({ children }: { children: ReactNode }) {
	const { t } = useTranslation("patient");
	const current = useCurrentPatient();
	const reportRequestError = useReportRequestError();
	const loadError = current.status === "error" ? current.error : undefined;
	const errorText = t("requirePatient.error.title");

	useEffect(() => {
		if (loadError) void reportRequestError(loadError, { display: "banner", action: "load-patient", message: "loading the patient failed", userMessage: errorText });
	}, [loadError, reportRequestError, errorText]);

	if (current.status === "found") return children;
	if (current.status === "loading") {
		return (
			<Box sx={{ p: 2 }}>
				<LoadingState state="loading" text={t("requirePatient.loading")} testId={patientTestIds.requirePatientMessage("loading")} />
			</Box>
		);
	}
	if (current.status === "error" && current.retry) {
		return (
			<Box sx={{ p: 2 }}>
				<LoadingState state="failed" onRetry={current.retry} testId={patientTestIds.requirePatientMessage("error")} retryTestId={patientTestIds.requirePatientRetry} />
			</Box>
		);
	}
	return (
		<Box data-testid={patientTestIds.requirePatientMessage(current.status)} sx={{ p: 2 }}>
			<Typography variant="h6" component="p">
				{t(`requirePatient.${current.status}.title`)}
			</Typography>
			{current.status === "none" && <Typography color="text.secondary">{t("requirePatient.none.hint")}</Typography>}
		</Box>
	);
}
