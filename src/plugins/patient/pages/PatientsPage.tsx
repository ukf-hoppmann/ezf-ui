import { Box } from "@mui/material";
import { PatientTable } from "../PatientTable";
import { patientTestIds } from "../testIds";

/**
 * The page of the entry `patients`: the patient table over the whole width.
 * The header area stays empty until the elements of the header exist
 * (TASK-049); the master data of the selected patient will get the room next
 * to the table (TASK-050).
 */
export default function PatientsPage() {
	return (
		<Box data-testid={patientTestIds.patientsPage} sx={{ display: "flex", gap: 2, p: 2 }}>
			<Box sx={{ flex: 1, minWidth: 0 }}>
				<PatientTable />
			</Box>
		</Box>
	);
}
