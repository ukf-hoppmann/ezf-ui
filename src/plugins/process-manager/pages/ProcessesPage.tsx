import { Box, Paper, Typography } from "@mui/material";
import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { usePageHeader, useReportRequestError } from "../../../core";
import { PatientField, RequirePatient } from "../../patient";
import { LoadingState } from "../../../shared";
import { processName } from "../tree/processLabel";
import { ProcessCardList } from "../templates/ProcessCardList";
import { Notice, ProcessView } from "../tree/ProcessView";
import { processManagerTestIds } from "../testIds";
import { ProcessSelectionProvider, useProcessSelection, useProcessSelectionOfAddress } from "../tree/useProcessSelection";
import { ShowInactiveProvider } from "../tree/useShowInactive";
import type { Process } from "../types";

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
	// Whether the list shows the inactive processes: state of the page, on by default (the overview has its own).
	const showInactive = useState(true);
	usePageHeader(
		<Box sx={{ display: "flex", justifyContent: "flex-end", alignItems: "center", flexWrap: "wrap", gap: 2, p: 2 }}>
			<Box sx={{ width: 320, maxWidth: "100%" }}>
				<PatientField />
			</Box>
		</Box>,
	);

	return (
		<ProcessSelectionProvider value={selection}>
			<ShowInactiveProvider value={showInactive}>
				<Box data-testid={processManagerTestIds.processesPage} sx={{ flex: 1, minHeight: 0, boxSizing: "border-box", display: "flex", flexDirection: "column", p: 2 }}>
					<RequirePatient>
						<ProcessesContent />
					</RequirePatient>
				</Box>
			</ShowInactiveProvider>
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

/**
 * A saved process. An inactive one is shown read only. The view starts anew when
 * that changes, so nothing the user typed or started (unsaved input, entries not
 * saved yet) stays in a process that can no longer be changed.
 */
function ExistingProcess({ process, processValueId }: { process: Process; processValueId: string }) {
	const readOnly = process.active === false;
	return <ProcessView key={readOnly ? "read-only" : "editable"} treeRef={{ template: false, pid: processValueId }} readOnly={readOnly} />;
}

/** The content below the header for the current patient: the chosen process, a new process, or a notice. */
function ProcessesContent() {
	const { t } = useTranslation("process-manager");
	const { selection, retry } = useProcessSelection();
	const reportRequestError = useReportRequestError();
	const loadError = selection.status === "error" ? selection.error : undefined;
	const errorText = t("page.error");
	useEffect(() => {
		if (loadError) void reportRequestError(loadError, { display: "banner", action: "load-processes", message: "loading the processes failed", userMessage: errorText });
	}, [loadError, reportRequestError, errorText]);

	switch (selection.status) {
		case "loading":
			return <LoadingState state="loading" text={t("page.loading")} testId={processManagerTestIds.processesNotice("loading")} />;
		case "error":
			return <LoadingState state="failed" onRetry={retry} testId={processManagerTestIds.processesNotice("error")} retryTestId={processManagerTestIds.retryButton} />;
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
			return selection.process.process_value_id ? <ExistingProcess process={selection.process} processValueId={selection.process.process_value_id} /> : null;
	}
}
