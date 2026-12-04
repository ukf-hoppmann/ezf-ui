import { useCallback, useMemo } from "react";
import { useTranslation } from "react-i18next";
import { useReportRequestError } from "../../../core";
import { loadCacheKey, useLoadSnvDataMutation } from "../api";
import { toLoadResult, type LoadResult } from "./loadResult";

/** What the loading area needs of a load: start it, whether it runs, and what the last one came to. */
export interface PatientLoad {
	/** Sends the ids to the backend. Does nothing without ids or while a load runs. */
	load: (patientIds: string[]) => Promise<LoadResult | undefined>;
	loading: boolean;
	/** What the last load of this tab came to; `undefined` before the first and while one runs. */
	result: LoadResult | undefined;
}

/**
 * Loads the data of patients into the session of the backend. The call has no
 * timeout and returns when the backend is done; leaving the page does not stop
 * it, and the next request for the state sees the result. An error of the
 * backend goes through `useReportRequestError` (rule 4 of `core.md`), with no
 * texts and no log entries of our own. The answer of the last load is kept
 * under `loadCacheKey`, so other blocks of this tab see it without props.
 */
export function useLoadPatients(): PatientLoad {
	const { t } = useTranslation("molecular-data");
	const reportRequestError = useReportRequestError();
	const [loadSnvData, { data, isLoading }] = useLoadSnvDataMutation({ fixedCacheKey: loadCacheKey });
	const result = useMemo(() => (data ? toLoadResult(data) : undefined), [data]);

	const load = useCallback(
		async (patientIds: string[]) => {
			if (patientIds.length === 0 || isLoading) return undefined;
			try {
				return toLoadResult(await loadSnvData(patientIds).unwrap());
			} catch (error) {
				void reportRequestError(error, { action: "load-snv-data", message: "loading the data of the patients failed", userMessage: t("load.failed") });
				return undefined;
			}
		},
		[isLoading, loadSnvData, reportRequestError, t],
	);
	return { load, loading: isLoading, result };
}
