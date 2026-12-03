import { Alert, Box } from "@mui/material";
import { useTranslation } from "react-i18next";
import type { Patient } from "../../patient";
import { loadCacheKey, useLoadSnvDataMutation } from "../api";
import { molecularDataTestIds } from "../testIds";
import { toLoadResult } from "./loadResult";

/**
 * The result of the last load of this tab when it loaded nothing
 * (`not_loaded`): the patients without analysis. It reads the answer itself;
 * only the patients of the selection, which carry the names, are handed in
 * (the chips stay after a load that loaded nothing).
 */
export function LoadOutcome({ patients }: { patients: Patient[] }) {
	const { t } = useTranslation("molecular-data");
	const [, { data }] = useLoadSnvDataMutation({ fixedCacheKey: loadCacheKey });
	const result = data ? toLoadResult(data) : undefined;
	if (result?.status !== "not_loaded") return null;

	return (
		<Alert severity="error" data-testid={molecularDataTestIds.loadOutcome} sx={{ mt: 2 }}>
			<strong>{t("outcome.title")}</strong> {t("outcome.text")}
			<Box component="ul" sx={{ m: 0, pl: 3 }}>
				{result.missingPatientIds.map((patientId) => {
					const patient = patients.find((chosen) => chosen.id === patientId);
					return (
						<li key={patientId} data-testid={molecularDataTestIds.outcomePatient(patientId)}>
							{patient ? `${patient.first_name} ${patient.last_name} (${patient.primary_hospital_id})` : patientId}
						</li>
					);
				})}
			</Box>
		</Alert>
	);
}
