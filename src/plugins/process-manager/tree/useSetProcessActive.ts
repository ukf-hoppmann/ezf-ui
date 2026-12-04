import { useCallback } from "react";
import { useTranslation } from "react-i18next";
import { modals, unsavedChanges, useReportRequestError } from "../../../core";
import { useSetProcessValueActiveStateMutation } from "../api";
import { useProcessSelection } from "./useProcessSelection";

/**
 * Inactivates a process (`active` false) or restores it. Inactivating the open
 * process while it has unsaved changes asks first (`modals.confirm`); "no"
 * does nothing. There is no other question. The process stays open and turns
 * read only, because the list comes anew. Restoring may activate another process
 * than the asked one (the backend names it); when the asked one is open, the
 * selection follows. A failure goes to the core (`useReportRequestError`).
 */
export function useSetProcessActive(): (processValueId: string, active: boolean) => Promise<void> {
	const { t } = useTranslation("process-manager");
	const { selection, select } = useProcessSelection();
	const [setState] = useSetProcessValueActiveStateMutation();
	const reportRequestError = useReportRequestError();
	const openId = selection.status === "existing" ? selection.process.process_value_id : undefined;

	return useCallback(
		async (processValueId: string, active: boolean) => {
			const isOpen = processValueId === openId;
			if (!active && isOpen && unsavedChanges.hasChanges()) {
				const confirmed = await modals.confirm({
					title: t("processList.inactivateUnsavedTitle"),
					message: t("processList.inactivateUnsavedMessage"),
					confirmText: t("processList.inactivateUnsavedConfirm"),
				});
				if (!confirmed) return;
			}
			try {
				const result = await setState({ process_value_id: processValueId, active }).unwrap();
				if (isOpen && result.process_value_id !== processValueId) select(result.process_value_id);
			} catch (error) {
				void reportRequestError(error, {
					action: "set-process-active",
					message: "changing the active state of the process failed",
					title: t("processList.setActiveFailedTitle"),
					userMessage: t("processList.setActiveFailedMessage"),
					rejectedTitle: t("processList.setActiveFailedTitle"),
				});
			}
		},
		[openId, select, setState, reportRequestError, t],
	);
}
