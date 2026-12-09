import { useCallback } from "react";
import { useTranslation } from "react-i18next";
import { useModals, type ModalAction } from "../../../core";
import { useProcessBuilderSettings } from "../properties/settings";
import type { Template } from "../model/types";
import { templateToRequest } from "../model/wire";
import { createCopyFeedback } from "./copyFeedback";
import { buildJsonView } from "./model";
import { TemplateJsonView } from "./TemplateJsonView";

/**
 * Opens the dialog with the template the way it is saved: `templateToRequest`
 * of the template at the moment of the call, with the separator of the
 * settings. The dialog only displays; closing it changes nothing. „JSON
 * kopieren“ is there only where the browser has a clipboard.
 */
export function useTemplateJsonDialog(template: Template): () => Promise<void> {
	const { t } = useTranslation("process-builder");
	const modals = useModals();
	const { nameSeparator } = useProcessBuilderSettings();
	return useCallback(async () => {
		const request = templateToRequest(template, nameSeparator);
		const view = buildJsonView(request);
		const feedback = createCopyFeedback();
		const actions: ModalAction<undefined>[] = [];
		if (typeof navigator !== "undefined" && navigator.clipboard) {
			actions.push({
				id: "copy",
				label: t("jsonView.copy"),
				side: "end",
				closes: false,
				onClick: async () => {
					await navigator.clipboard.writeText(view.text);
					feedback.show();
				},
			});
		}
		actions.push({ id: "close", label: t("jsonView.close"), variant: "contained", side: "end" });
		await modals.confirmWithBody({
			title: t("jsonView.title", { name: template.process_name }),
			maxWidth: "xl",
			height: "full",
			initialData: undefined,
			body: () => <TemplateJsonView view={view} request={request} feedback={feedback} />,
			actions,
		});
	}, [template, nameSeparator, modals, t]);
}
