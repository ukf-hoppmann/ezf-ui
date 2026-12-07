import { useMemo } from "react";
import { useLogger, useSlotActions, type SlotAction } from "../../../core";
import { isPatientRowAction, patientRowActionsSlot, type PatientRowAction } from "./rowActions";

/** Contributions already reported as invalid, so that a render does not repeat the warning. */
const reported = new WeakSet<object>();

/**
 * The actions of the slot `patient.row-actions` in the order of the core, without
 * those whose additional fields are invalid; each of those is logged once.
 */
export function usePatientRowActions(): readonly SlotAction<PatientRowAction>[] {
	const all = useSlotActions<PatientRowAction>(patientRowActionsSlot);
	const logger = useLogger();
	return useMemo(
		() =>
			all.filter(({ ownerId, action }) => {
				if (isPatientRowAction(action)) return true;
				if (!reported.has(action)) {
					reported.add(action);
					logger.warn({
						action: "row-action",
						message: `plugin '${ownerId}' contributes the invalid row action '${action.name}' to '${patientRowActionsSlot}'; it is ignored`,
						data: { plugin: ownerId, name: action.name },
					});
				}
				return false;
			}),
		[all, logger],
	);
}
