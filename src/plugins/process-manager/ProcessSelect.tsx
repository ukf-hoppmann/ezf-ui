import { TextField } from "@mui/material";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { useCurrentPatient } from "../patient";
import { processLabel, processName } from "./processLabel";
import { addProcessValue, newProcessValue } from "./processSelection";
import { TemplateMenu } from "./TemplateMenu";
import { processManagerTestIds } from "./testIds";
import { useProcessSelection } from "./useProcessSelection";

export interface ProcessSelectProps {
	/** Square off the right corners, so that a button can be joined to the field. */
	joinedRight?: boolean;
}

/**
 * The selection field of the process for the header: first the entry „Neuer
 * Prozess …“, which opens the menu of the templates and starts a new process
 * from the chosen one (the field keeps its value if the menu is closed without
 * a choice), then the processes of the patient with name and date, the newest
 * first, and while a new process is chosen, that one on top of them. Choosing
 * goes there through `useProcessSelection`. The field is locked without a patient.
 */
export function ProcessSelect({ joinedRight = false }: ProcessSelectProps) {
	const { t } = useTranslation("process-manager");
	const { selection, processes = [], select, startNew } = useProcessSelection();
	const patientFound = useCurrentPatient().status === "found";
	const [menuAnchor, setMenuAnchor] = useState<HTMLElement | null>(null);
	const value = selection.status === "existing" ? (selection.process.process_value_id ?? "") : selection.status === "new" ? newProcessValue : "";

	return (
		<>
			<TextField
				select
				size="small"
				fullWidth
				label={t("processSelect.label")}
				value={value}
				disabled={!patientFound}
				onChange={(event) => {
					const chosen = event.target.value;
					if (chosen === addProcessValue) setMenuAnchor(event.target as unknown as HTMLElement);
					else if (chosen && chosen !== newProcessValue) select(chosen);
				}}
				sx={joinedRight ? { "& .MuiOutlinedInput-notchedOutline": { borderTopRightRadius: 0, borderBottomRightRadius: 0 } } : undefined}
				slotProps={{ select: { native: true }, inputLabel: { shrink: true }, htmlInput: { "data-testid": processManagerTestIds.processSelect } }}
			>
				{value === "" && <option value="" disabled />}
				<option value={addProcessValue}>{t("processSelect.add")}</option>
				{selection.status === "new" && <option value={newProcessValue}>{t("processSelect.newProcess", { name: processName(selection.template, t) })}</option>}
				{processes.map((process) => (
					<option key={process.process_value_id} value={process.process_value_id}>
						{processLabel(process, t)}
					</option>
				))}
			</TextField>
			<TemplateMenu anchor={menuAnchor} onClose={() => setMenuAnchor(null)} onSelect={(template) => startNew(template.process_id)} />
		</>
	);
}
