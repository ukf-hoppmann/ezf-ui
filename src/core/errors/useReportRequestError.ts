import { useMemo } from "react";
import { banners } from "../banners/banners";
import { useLogger } from "../logging/useLogger";
import { modals } from "../modals/modals";
import { createRequestErrorReporter } from "./requestErrors";
import type { ReportRequestError } from "./types";
import { useReportError } from "./useReportError";

/** Handles the error of a failed request for the origin of the nearest `LoggerOriginProvider`, otherwise `core`. */
export function useReportRequestError(): ReportRequestError {
	const reportError = useReportError();
	const logger = useLogger();
	return useMemo(() => createRequestErrorReporter({ reportError, modals, banners, logger }), [reportError, logger]);
}
