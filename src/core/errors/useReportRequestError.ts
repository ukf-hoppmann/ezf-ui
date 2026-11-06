import { useMemo } from "react";
import { modals } from "../modals/modals";
import { createRequestErrorReporter } from "./requestErrors";
import type { ReportRequestError } from "./types";
import { useReportError } from "./useReportError";

/** Handles the error of a failed request for the origin of the nearest `LoggerOriginProvider`, otherwise `core`. */
export function useReportRequestError(): ReportRequestError {
	const reportError = useReportError();
	return useMemo(() => createRequestErrorReporter({ reportError, modals }), [reportError]);
}
