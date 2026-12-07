import AccountTreeIcon from "@mui/icons-material/AccountTree";
import type { ActionContribution } from "../../../core";
import { patientRowActionsSlot, type PatientRowAction } from "../../patient";
import { processesPage } from "../targets/processesPage";

/** The row action of the patient table „In Prozessen öffnen“: the icon and the double click lead to the processes of the patient. */
export const openProcessesAction = {
	slot: patientRowActionsSlot,
	name: "open-processes",
	title: "action.openProcesses",
	icon: AccountTreeIcon,
	feature: "processes",
	target: processesPage,
	primary: true,
} satisfies ActionContribution & PatientRowAction;
