import { Box, Button, CircularProgress, Typography } from "@mui/material";
import { useMemo, type ReactNode } from "react";
import { useTranslation } from "react-i18next";
import { usePageHeader } from "../../../core";
import { PatientField, RequirePatient, useCurrentPatient } from "../../patient";
import { processName } from "../processLabel";
import { ProcessList } from "../ProcessList";
import { ProcessSelect } from "../ProcessSelect";
import { TemplatePicker } from "../TemplatePicker";
import { processManagerTestIds, type ProcessesNotice } from "../testIds";
import { ProcessSelectionProvider, useProcessSelection, useProcessSelectionOfAddress } from "../useProcessSelection";

/**
 * The page of the entry `processes`: in the header the patient field, the
 * selection of the process, and „Neuer Prozess“ (template picker); below, for
 * now, the list of the processes of the patient (tree and form follow with
 * TASK-066 and TASK-067). The chosen process comes from the address
 * (`useProcessSelectionOfAddress`) and is handed to header and content alike.
 * Without a patient the content shows the message of `RequirePatient`.
 */
export default function ProcessesPage() {
	const selection = useProcessSelectionOfAddress();
	const patientFound = useCurrentPatient().status === "found";
	usePageHeader(
		useMemo(
			() => (
				<ProcessSelectionProvider value={selection}>
					<Box sx={{ display: "flex", alignItems: "center", flexWrap: "wrap", gap: 2, p: 2 }}>
						<Box sx={{ width: 320, maxWidth: "100%" }}>
							<PatientField />
						</Box>
						<Box sx={{ width: 320, maxWidth: "100%" }}>
							<ProcessSelect />
						</Box>
						<TemplatePicker disabled={!patientFound} onSelect={(template) => selection.startNew(template.process_id)} />
					</Box>
				</ProcessSelectionProvider>
			),
			[selection, patientFound],
		),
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

/** The content below the header for the current patient: the list, a new process, or a notice. */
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
				<Notice notice="empty">
					<Box>
						<Typography variant="h6" component="p">
							{t("page.empty")}
						</Typography>
						<Typography color="text.secondary">{t("page.emptyHint")}</Typography>
					</Box>
				</Notice>
			);
		case "unknownProcess":
		case "unknownTemplate":
			return (
				<Notice notice={selection.status}>
					<Typography>{t(`page.${selection.status}`)}</Typography>
				</Notice>
			);
		case "new":
			return (
				<>
					<Typography data-testid={processManagerTestIds.newProcessNotice} sx={{ mb: 1 }}>
						{t("page.newProcess", { name: processName(selection.template, t) })}
					</Typography>
					<ProcessList />
				</>
			);
		case "existing":
			return <ProcessList />;
	}
}

function Notice({ notice, children }: { notice: ProcessesNotice; children: ReactNode }) {
	return (
		<Box data-testid={processManagerTestIds.processesNotice(notice)} sx={{ display: "flex", alignItems: "center", gap: 2 }}>
			{children}
		</Box>
	);
}
