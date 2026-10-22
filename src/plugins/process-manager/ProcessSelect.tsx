import { TextField } from "@mui/material";
import { useTranslation } from "react-i18next";
import { processLabel, processName } from "./processLabel";
import { newProcessValue } from "./processSelection";
import { processManagerTestIds } from "./testIds";
import { useProcessSelection } from "./useProcessSelection";

/**
 * The selection field of the process for the header: the processes of the
 * patient with name and date, the newest first, and on top a new process while
 * one is chosen. Choosing one goes there through `useProcessSelection`.
 */
export function ProcessSelect() {
	const { t } = useTranslation("process-manager");
	const { selection, processes = [], select } = useProcessSelection();
	const value = selection.status === "existing" ? (selection.process.process_value_id ?? "") : selection.status === "new" ? newProcessValue : "";

	return (
		<TextField
			select
			size="small"
			fullWidth
			label={t("processSelect.label")}
			value={value}
			disabled={processes.length === 0 && selection.status !== "new"}
			onChange={(event) => {
				if (event.target.value && event.target.value !== newProcessValue) select(event.target.value);
			}}
			slotProps={{ select: { native: true }, inputLabel: { shrink: true }, htmlInput: { "data-testid": processManagerTestIds.processSelect } }}
		>
			{value === "" && <option value="" disabled />}
			{selection.status === "new" && <option value={newProcessValue}>{t("processSelect.newProcess", { name: processName(selection.template, t) })}</option>}
			{processes.map((process) => (
				<option key={process.process_value_id} value={process.process_value_id}>
					{processLabel(process, t)}
				</option>
			))}
		</TextField>
	);
}
