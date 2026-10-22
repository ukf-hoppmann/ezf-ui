import { List, ListItemButton, ListItemText } from "@mui/material";
import { useTranslation } from "react-i18next";
import { processName } from "./processLabel";
import { formatProcessDate } from "./processes";
import { processManagerTestIds } from "./testIds";
import { useProcessSelection } from "./useProcessSelection";

/**
 * The processes of the patient as a list, the newest first, each with name and
 * date as in the old process list; the chosen one is marked. A click chooses a
 * process through `useProcessSelection`.
 */
export function ProcessList() {
	const { t } = useTranslation("process-manager");
	const { selection, processes = [], select } = useProcessSelection();
	const chosen = selection.status === "existing" ? selection.process.process_value_id : undefined;

	return (
		<List aria-label={t("processList.label")} data-testid={processManagerTestIds.processList}>
			{processes.map((process) => {
				const id = process.process_value_id!;
				const current = id === chosen;
				return (
					<ListItemButton
						key={id}
						selected={current}
						aria-current={current ? "true" : undefined}
						onClick={() => select(id)}
						data-testid={processManagerTestIds.processListItem(id)}
					>
						<ListItemText primary={processName(process, t)} secondary={formatProcessDate(process.created_at)} />
					</ListItemButton>
				);
			})}
		</List>
	);
}
