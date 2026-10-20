import { Box, Divider } from "@mui/material";
import { usePageHeader } from "../../../core";
import { CoreDataPanel } from "../CoreDataPanel";
import { CurrentPatientField } from "../CurrentPatientField";
import { PatientSearchField } from "../PatientSearchField";
import { PatientTable } from "../PatientTable";
import { patientTestIds } from "../testIds";
import { useCoreDataEditing } from "../useCoreDataEditing";

/**
 * The page of the entry `patients`: in the header the current patient and the
 * search, below the patient table over the whole width. The master data form
 * opens next to the table when the address has `?edit=1` (the edit button of a
 * row sets it), with the table and the form side by side, one below the other
 * on a narrow window. A click on a row only selects the patient.
 */
export default function PatientsPage() {
	const editing = useCoreDataEditing();
	usePageHeader(
		<Box sx={{ display: "flex", justifyContent: "space-between", flexWrap: "wrap", gap: 2, p: 2 }}>
			<Box sx={{ width: 320, maxWidth: "100%" }}>
				<CurrentPatientField />
			</Box>
			<Box sx={{ width: 300, maxWidth: "100%" }}>
				<PatientSearchField />
			</Box>
		</Box>,
	);

	return (
		<Box data-testid={patientTestIds.patientsPage} sx={{ display: "flex", flexDirection: { xs: "column", md: "row" }, gap: 2, p: 2 }}>
			<Box sx={{ flex: editing.editing ? { md: "0 0 50%" } : 1, minWidth: 0 }}>
				<PatientTable onSelect={editing.select} onEdit={editing.edit} />
			</Box>
			{editing.editing && (
				<>
					<Divider orientation="vertical" flexItem sx={{ display: { xs: "none", md: "block" } }} />
					<Box sx={{ flex: 1, minWidth: 0 }}>
						<CoreDataPanel onSaved={editing.saved} onCancel={editing.close} onDirtyChange={editing.setChanged} />
					</Box>
				</>
			)}
		</Box>
	);
}
