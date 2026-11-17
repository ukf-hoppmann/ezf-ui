import { useCallback, useRef } from "react";
import { useTranslation } from "react-i18next";
import { banners, modals, useReportRequestError, type BannerHandle } from "../../../core";
import { usePersistFormMutation } from "../api";
import type { SaveRequestInput } from "./saveRequest";
import { validateForm, type TakenValues } from "./validateForm";

/** How long the short notes about a save stay. */
const bannerMs = 4000;

/** `saved`; `invalid`: not sent, the fields are wrong; `failed`: the user has been told why it was not saved. */
export type SaveOutcome = "saved" | "invalid" | "failed";

export interface FormSave {
	/**
	 * Saves the form of a node: validates first (a wrong form is not sent; the
	 * user gets the short warning), then sends it. A backend that does not
	 * accept the form shows a dialog; a failed request goes to the core
	 * (`useReportRequestError`). Success shows the short note. Never rejects.
	 */
	save(input: SaveRequestInput, takenValues?: TakenValues): Promise<SaveOutcome>;
}

/** Saving a form of the page, the same for main forms and entries of subform fields. */
export function useFormSave(): FormSave {
	const { t } = useTranslation("process-manager");
	const [persist] = usePersistFormMutation();
	const reportRequestError = useReportRequestError();
	const invalidBanner = useRef<BannerHandle | undefined>(undefined);

	const save = useCallback(
		async (input: SaveRequestInput, takenValues?: TakenValues): Promise<SaveOutcome> => {
			invalidBanner.current?.close();
			if (!validateForm(input.form, takenValues).valid) {
				invalidBanner.current = banners.show({ severity: "warning", message: t("form.invalid"), autoHideMs: bannerMs });
				return "invalid";
			}
			try {
				const result = await persist(input).unwrap();
				if (result.status === "rejected") {
					void modals.alert({
						severity: "error",
						title: t("form.saveRejected"),
						message: result.message,
						details: result.details ? [{ label: t("form.details"), value: result.details }] : undefined,
					});
					return "failed";
				}
				banners.show({ severity: "success", message: t("form.saved"), autoHideMs: bannerMs });
				return "saved";
			} catch (error) {
				void reportRequestError(error, { action: "save-form", message: "saving the form failed", userMessage: t("form.saveFailed"), rejectedTitle: t("form.saveRejected") });
				return "failed";
			}
		},
		[persist, reportRequestError, t],
	);

	return { save };
}
