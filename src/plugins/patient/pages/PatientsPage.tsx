import PersonAddIcon from "@mui/icons-material/PersonAdd";
import { Box, Button, Divider } from "@mui/material";
import { useTranslation } from "react-i18next";
import { usePageHeader } from "../../../core";
import { CoreDataPanel } from "../CoreDataPanel";
import { NewPatientPanel } from "../NewPatientPanel";
import { PatientField } from "../PatientField";
import { PatientTable } from "../PatientTable";
import { patientTestIds } from "../testIds";
import { useCoreDataEditing } from "../useCoreDataEditing";

/**
 * The page of the entry `patients`: in the header the button for a new patient
 * and the patient field (current patient and search), below the patient table
 * over the whole width. Next to the table opens, by the address, the master
 * data form (`?edit=1`; the edit button of a row sets it) or the form for a new
 * patient (`?edit=new`; the button in the header sets it), with the table and
 * the form side by side, one below the other on a narrow window. A click on a
 * row only selects the patient.
 */
export default function PatientsPage() {
	const { t } = useTranslation("patient");
	const editing = useCoreDataEditing();
	usePageHeader(
		<Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 2, p: 2 }}>
			<Button variant="outlined" startIcon={<PersonAddIcon />} onClick={editing.create} data-testid={patientTestIds.newPatientButton}>
				{t("newPatient.button")}
			</Button>
			<Box sx={{ width: 320, maxWidth: "100%" }}>
				<PatientField />
			</Box>
		</Box>,
	);

	const open = editing.mode !== "closed";
	return (
		<Box data-testid={patientTestIds.patientsPage} sx={{ display: "flex", flexDirection: { xs: "column", md: "row" }, gap: 2, p: 2 }}>
			<Box sx={{ flex: open ? { md: "0 0 50%" } : 1, minWidth: 0 }}>
				<PatientTable onSelect={editing.select} onEdit={editing.edit} />
			</Box>
			{open && (
				<>
					<Divider orientation="vertical" flexItem sx={{ display: { xs: "none", md: "block" } }} />
					<Box sx={{ flex: 1, minWidth: 0 }}>
						{editing.mode === "edit" ? (
							<CoreDataPanel onSaved={editing.saved} onCancel={editing.close} onDirtyChange={editing.setChanged} />
						) : (
							<NewPatientPanel onSaved={editing.saved} onCancel={editing.close} onDirtyChange={editing.setChanged} />
						)}
					</Box>
				</>
			)}
		</Box>
	);
}
