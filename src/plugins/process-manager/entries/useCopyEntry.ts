import { useCallback } from "react";
import { useTranslation } from "react-i18next";
import { useAppDispatch, useReportRequestError } from "../../../core";
import { processManagerApi } from "../api";
import { nodeFormRequest } from "../form/nodeFormRequest";
import { findFormNode, type ProcessTree } from "../tree/processTree";
import type { ProvisionalEntries } from "../form/useProvisionalEntries";

/**
 * Copies the saved entry with this key from the tree: loads its saved form
 * (the tree only has its label) and starts the copy as `copyEntry` says. When
 * the form cannot be loaded, the error goes to the core
 * (`useReportRequestError`) and nothing is started.
 */
export function useCopyEntry(tree: ProcessTree | undefined, entries: Pick<ProvisionalEntries, "copyEntry">): (key: string) => Promise<void> {
	const { t } = useTranslation("process-manager");
	const dispatch = useAppDispatch();
	const reportRequestError = useReportRequestError();
	const { copyEntry } = entries;

	return useCallback(
		async (key: string) => {
			const node = tree && findFormNode(tree, key);
			if (!tree || !node || node.provisional) return;
			const request = nodeFormRequest(tree, node);
			if (request.kind !== "entry") return;
			const args = { pid: request.pid, formId: request.formId, parentFormValueId: request.parentFormValueId, formValueId: request.formValueId };
			try {
				const form = await dispatch(processManagerApi.endpoints.getEntry.initiate(args, { subscribe: false, forceRefetch: true })).unwrap();
				if (!form) throw new Error("the backend delivered no form for the entry");
				copyEntry(key, form);
			} catch (error) {
				void reportRequestError(error, {
					action: "copy-entry",
					message: "loading the entry to copy failed",
					title: t("subform.copyFailedTitle"),
					userMessage: t("subform.copyFailedMessage"),
					rejectedTitle: t("subform.copyFailedTitle"),
				});
			}
		},
		[tree, dispatch, copyEntry, reportRequestError, t],
	);
}
