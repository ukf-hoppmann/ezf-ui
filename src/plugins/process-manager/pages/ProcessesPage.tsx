import { Box, Button, CircularProgress, Typography } from "@mui/material";
import { useMemo } from "react";
import { useTranslation } from "react-i18next";
import { usePageHeader } from "../../../core";
import { PatientField, RequirePatient, useCurrentPatient } from "../../patient";
import { processName } from "../processLabel";
import { ProcessesPanel } from "../ProcessesPanel";
import { ProcessSelect } from "../ProcessSelect";
import { Notice, ProcessView } from "../ProcessView";
import { TemplatePicker } from "../TemplatePicker";
import { processManagerTestIds } from "../testIds";
import { ProcessSelectionProvider, useProcessSelection, useProcessSelectionOfAddress } from "../useProcessSelection";

/**
 * The page of the entry `processes`: in the header the patient field, the
 * selection of the process, and „Neuer Prozess“ (template picker); below the
 * tree of the chosen process and the form of the chosen node (`ProcessView`).
 * The chosen process and node come from the address
 * (`useProcessSelectionOfAddress`) and are handed to header and content alike.
 * Without a patient the content shows the message of `RequirePatient`.
 */
export default function ProcessesPage() {
	const { t } = useTranslation("process-manager");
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
						<Box data-testid={processManagerTestIds.processSelectGroup} sx={{ display: "flex", alignItems: "stretch", width: 420, maxWidth: "100%" }}>
							<Box sx={{ flex: 1, minWidth: 0 }}>
								<ProcessSelect joinedRight />
							</Box>
							<TemplatePicker
								label={t("templatePicker.buttonShort")}
								disabled={!patientFound}
								onSelect={(template) => selection.startNew(template.process_id)}
								sx={{ height: 40, ml: "-1px", flexShrink: 0, whiteSpace: "nowrap", borderTopLeftRadius: 0, borderBottomLeftRadius: 0 }}
							/>
						</Box>
					</Box>
				</ProcessSelectionProvider>
			),
			[selection, patientFound, t],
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
					<Box sx={{ width: 320, flexShrink: 0, maxWidth: "40%" }}>
						<ProcessesPanel />
					</Box>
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
				<Notice notice={selection.status}>
					<Typography>{t(`page.${selection.status}`)}</Typography>
				</Notice>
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
