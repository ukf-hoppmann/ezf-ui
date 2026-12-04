import { useCallback, useRef } from "react";
import { useTranslation } from "react-i18next";
import { banners, modals, useAppDispatch, useReportRequestError, type BannerHandle } from "../../../core";
import { invalidateTemplateList } from "../../process-manager";
import { usePersistTemplateMutation } from "../api";
import { templateToRequest } from "../model/wire";
import { useProcessBuilderSettings } from "../properties/settings";
import { useTemplateDraft } from "./useTemplateDraft";

/** How long the short notes about a save stay. */
const bannerMs = 4000;

/** `saved`; `invalid`: not sent, the marked elements are wrong; `failed`: the user has been told why it was not saved. */
export type TemplateSaveOutcome = "saved" | "invalid" | "failed";

/**
 * Saves the draft (spec STORY-017, section 6.1). A draft with problems is not
 * sent: the problems are shown (`showProblems`) and the user gets a short
 * warning. A backend that does not accept the template shows a dialog; a failed
 * request goes to the core (`useReportRequestError`). Success shows a short
 * note, takes the draft as saved, and makes the process manager load its list of
 * templates anew. Never rejects.
 */
export function useTemplateSave(): { save(): Promise<TemplateSaveOutcome>; saving: boolean } {
	const { t } = useTranslation("process-builder");
	const { nameSeparator } = useProcessBuilderSettings();
	const { template, validate, showProblems, markSaved } = useTemplateDraft();
	const [persist, { isLoading }] = usePersistTemplateMutation();
	const dispatch = useAppDispatch();
	const reportRequestError = useReportRequestError();
	const invalidBanner = useRef<BannerHandle | undefined>(undefined);

	const save = useCallback(async (): Promise<TemplateSaveOutcome> => {
		invalidBanner.current?.close();
		if (validate().length > 0) {
			showProblems();
			invalidBanner.current = banners.show({ severity: "warning", message: t("save.invalid"), autoHideMs: bannerMs });
			return "invalid";
		}
		try {
			const result = await persist(templateToRequest(template, nameSeparator)).unwrap();
			if (result.status === "rejected") {
				void modals.alert({
					severity: "error",
					title: t("save.rejected"),
					message: result.message,
					details: result.details ? [{ label: t("save.details"), value: result.details }] : undefined,
				});
				return "failed";
			}
			markSaved(template);
			dispatch(invalidateTemplateList());
			banners.show({ severity: "success", message: t("save.saved"), autoHideMs: bannerMs });
			return "saved";
		} catch (error) {
			void reportRequestError(error, { action: "save-template", message: "saving the template failed", userMessage: t("save.failed"), rejectedTitle: t("save.rejected") });
			return "failed";
		}
	}, [validate, showProblems, markSaved, persist, template, nameSeparator, dispatch, reportRequestError, t]);

	return { save, saving: isLoading };
}
