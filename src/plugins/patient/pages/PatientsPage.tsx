import { Box } from "@mui/material";
import { usePageHeader } from "../../../core";
import { CurrentPatientField } from "../CurrentPatientField";
import { PatientSearchField } from "../PatientSearchField";
import { PatientTable } from "../PatientTable";
import { patientTestIds } from "../testIds";

/**
 * The page of the entry `patients`: the patient table over the whole width,
 * and in the header the current patient and the search. The master data of the
 * selected patient will get the room next to the table (TASK-050).
 */
export default function PatientsPage() {
	usePageHeader(
		<Box sx={{ display: "flex", gap: 2, p: 2 }}>
			<Box sx={{ flex: 1 }}>
				<CurrentPatientField />
			</Box>
			<Box sx={{ flex: 1 }}>
				<PatientSearchField />
			</Box>
		</Box>,
	);

	return (
		<Box data-testid={patientTestIds.patientsPage} sx={{ display: "flex", gap: 2, p: 2 }}>
			<Box sx={{ flex: 1, minWidth: 0 }}>
				<PatientTable />
			</Box>
		</Box>
	);
}
