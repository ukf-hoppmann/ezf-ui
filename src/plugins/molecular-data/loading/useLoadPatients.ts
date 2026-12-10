import { useCallback } from "react";
import { useTranslation } from "react-i18next";
import { requestErrorCode, useReportRequestError } from "../../../core";
import { loadCacheKey, useLoadSnvDataMutation } from "../api";
import type { SnvSelection } from "../types";
import { isAnalysisErrorCode } from "./analysisErrorCodes";

/** What the loading area needs of a load: start it, and whether it runs. */
export interface PatientLoad {
	/** Sends the selections to the backend; resolves to the generation of the loaded data, or `undefined` when nothing was loaded. Does nothing without selections or while a load runs. */
	load: (selections: SnvSelection[]) => Promise<number | undefined>;
	loading: boolean;
}

/**
 * Loads the data of the chosen analyses into the session of the backend. The
 * call has no timeout and returns when the backend is done; leaving the page
 * does not stop it, and the next request for the state sees the result. An
 * error of the backend goes through `useReportRequestError` (rule 4 of
 * `core.md`), with no texts and no log entries of our own; after the two
 * analysis errors `onAnalysisError` is called so the analyses are asked for
 * again. The answer is kept under `loadCacheKey`, so other blocks of this tab
 * (the banners) see it without props.
 */
export function useLoadPatients({ onAnalysisError }: { onAnalysisError?: () => void } = {}): PatientLoad {
	const { t } = useTranslation("molecular-data");
	const reportRequestError = useReportRequestError();
	const [loadSnvData, { isLoading }] = useLoadSnvDataMutation({ fixedCacheKey: loadCacheKey });

	const load = useCallback(
		async (selections: SnvSelection[]) => {
			if (selections.length === 0 || isLoading) return undefined;
			try {
				return (await loadSnvData(selections).unwrap()).generation;
			} catch (error) {
				if (isAnalysisErrorCode(requestErrorCode(error))) onAnalysisError?.();
				void reportRequestError(error, { action: "load-snv-data", message: "loading the data of the patients failed", userMessage: t("load.failed") });
				return undefined;
			}
		},
		[isLoading, loadSnvData, onAnalysisError, reportRequestError, t],
	);
	return { load, loading: isLoading };
}
