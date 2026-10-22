import { Paper, Typography } from "@mui/material";
import { useTranslation } from "react-i18next";
import { ProcessList } from "./ProcessList";
import { TemplatePicker } from "./TemplatePicker";
import { processManagerTestIds } from "./testIds";
import { useProcessSelection } from "./useProcessSelection";

/**
 * The processes of the patient as a list, the newest first, with „Neuer
 * Prozess“ below it, on a paper of their own. The list scrolls when it is long.
 * It is the second way to choose a process or to start a new one, next to the
 * header (selection field and button); both go through `useProcessSelection`.
 */
export function ProcessesPanel() {
	const { t } = useTranslation("process-manager");
	const { startNew } = useProcessSelection();
	return (
		<Paper data-testid={processManagerTestIds.processesPanel} elevation={2} sx={{ p: 1 }}>
			<Typography variant="subtitle2" color="text.secondary" data-testid={processManagerTestIds.processesPanelHeading} sx={{ px: 1, pb: 0.5 }}>
				{t("processesPanel.heading")}
			</Typography>
			<div style={{ maxHeight: 240, overflowY: "auto" }}>
				<ProcessList />
			</div>
			<TemplatePicker fullWidth variant="outlined" onSelect={(template) => startNew(template.process_id)} buttonTestId={processManagerTestIds.panelNewProcessButton} />
		</Paper>
	);
}
