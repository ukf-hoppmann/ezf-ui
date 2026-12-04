import { Box, Chip, Typography } from "@mui/material";
import { useTranslation } from "react-i18next";
import type { Patient } from "../../patient";
import { molecularDataTestIds } from "../testIds";

export interface PatientChipsProps {
	patients: Patient[];
	onRemove: (patientId: string) => void;
	disabled?: boolean;
}

const label = (patient: Patient) => `${patient.first_name} ${patient.last_name} (${patient.primary_hospital_id})`;

/**
 * The look of the selection: the chosen patients as chips with a X. This is
 * the only component that knows the form; to change the form of the selection
 * (a list, a table), replace this one. The logic is in `usePatientSelection`.
 */
export function PatientChips({ patients, onRemove, disabled = false }: PatientChipsProps) {
	const { t } = useTranslation("molecular-data");
	if (patients.length === 0) return <Typography color="text.secondary">{t("select.empty")}</Typography>;
	return (
		<Box sx={{ display: "flex", flexWrap: "wrap", gap: 1 }}>
			{patients.map((patient) => (
				<Chip
					key={patient.id}
					label={label(patient)}
					disabled={disabled}
					onDelete={() => onRemove(patient.id)}
					data-testid={molecularDataTestIds.chip(patient.id)}
					deleteIcon={<span data-testid={molecularDataTestIds.chipRemove(patient.id)} aria-label={t("select.remove", { name: label(patient) })} role="img">✕</span>}
				/>
			))}
		</Box>
	);
}
