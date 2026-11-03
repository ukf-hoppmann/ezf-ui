import { Box, Button, CircularProgress, Paper, Typography } from "@mui/material";
import { useTranslation } from "react-i18next";
import { usePageHeader } from "../../../core";
import { PatientField, RequirePatient } from "../../patient";
import { processName } from "../processLabel";
import { ProcessCardList } from "../ProcessCardList";
import { Notice, ProcessView } from "../ProcessView";
import { processManagerTestIds } from "../testIds";
import { ProcessSelectionProvider, useProcessSelection, useProcessSelectionOfAddress } from "../useProcessSelection";

/**
 * The page of the entry `processes`: in the header, on the right, the patient
 * field; below the list of the processes with the tree of the chosen one and
 * the form of the chosen node (`ProcessView`). The chosen process and node
 * come from the address (`useProcessSelectionOfAddress`) and are handed to the
 * content.
 * Without a patient the content shows the message of `RequirePatient`.
 */
export default function ProcessesPage() {
	const selection = useProcessSelectionOfAddress();
	usePageHeader(
		<Box sx={{ display: "flex", justifyContent: "flex-end", alignItems: "center", flexWrap: "wrap", gap: 2, p: 2 }}>
			<Box sx={{ width: 320, maxWidth: "100%" }}>
				<PatientField />
			</Box>
		</Box>,
	);

	return (
		<ProcessSelectionProvider value={selection}>
			<Box data-testid={processManagerTestIds.processesPage} sx={{ p: 2 }}>
				<RequirePatient>
					<ProcessesContent />
				</RequirePatient>
			</Box>
		</ProcessSelectionProvider>
	);
}

/** The list of the processes on its own, where no process is open: the way to choose or to start one. */
function ProcessListColumn() {
	return (
		<Box sx={{ width: 320, flexShrink: 0, maxWidth: "40%" }}>
			<Paper data-testid={processManagerTestIds.processListPanel} elevation={2} sx={{ p: 1 }}>
				<ProcessCardList />
			</Paper>
		</Box>
	);
}

/** The content below the header for the current patient: the chosen process, a new process, or a notice. */
function ProcessesContent() {
	const { t } = useTranslation("process-manager");
	const { selection, retry } = useProcessSelection();

	switch (selection.status) {
		case "loading":
			return (
				<Notice notice="loading">
					<CircularProgress size={20} aria-label={t("page.loading")} />
					<Typography>{t("page.loading")}</Typography>
				</Notice>
			);
		case "error":
			return (
				<Notice notice="error">
					<Typography>{t("page.error")}</Typography>
					<Button variant="outlined" onClick={retry} data-testid={processManagerTestIds.retryButton}>
						{t("page.retry")}
					</Button>
				</Notice>
			);
		case "empty":
			return (
				<Box sx={{ display: "flex", gap: 3, alignItems: "flex-start" }}>
					<ProcessListColumn />
					<Notice notice="empty">
						<Box>
							<Typography variant="h6" component="p">
								{t("page.empty")}
							</Typography>
							<Typography color="text.secondary">{t("page.emptyHint")}</Typography>
						</Box>
					</Notice>
				</Box>
			);
		case "unknownProcess":
		case "unknownTemplate":
			return (
				<Box sx={{ display: "flex", gap: 3, alignItems: "flex-start" }}>
					<ProcessListColumn />
					<Notice notice={selection.status}>
						<Typography>{t(`page.${selection.status}`)}</Typography>
					</Notice>
				</Box>
			);
		case "new":
			return (
				<>
					<Typography data-testid={processManagerTestIds.newProcessNotice} sx={{ mb: 2 }}>
						{t("page.newProcess", { name: processName(selection.template, t) })}
					</Typography>
					<ProcessView treeRef={{ template: true, pid: selection.template.process_id }} />
				</>
			);
		case "existing":
			return selection.process.process_value_id ? <ProcessView treeRef={{ template: false, pid: selection.process.process_value_id }} /> : null;
	}
}
