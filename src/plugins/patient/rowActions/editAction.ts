import EditIcon from "@mui/icons-material/Edit";
import type { ActionContribution } from "../../../core";
import { editParameter, editParameterValue } from "./editParameter";
import { patientRowActionsSlot, type PatientRowAction } from "./rowActions";

/** The pencil in each row: stays on the page and opens the master data form of that patient. */
export const editAction = {
	slot: patientRowActionsSlot,
	name: "edit",
	title: "coreData.edit",
	icon: EditIcon,
	view: { [editParameter]: editParameterValue.edit },
} satisfies ActionContribution & PatientRowAction;
