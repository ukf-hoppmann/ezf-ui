import type { SnvWarning } from "../types";

/**
 * TEMPORARY. The warning of the backend that it picked the analysis itself
 * (the first one of the patient) until the user can choose it explicitly
 * (backend TASK-007). The whole display of this warning is this file, its
 * call in `warningBanners.ts`, the texts `warning.analysis` in `locales`, and
 * its cases in `warningBanners.test.ts`; when the backend chooses the
 * analysis, those are deleted and nothing else changes.
 */
const temporaryAnalysisCode = "TEMPORARY_ANALYSIS_AUTO_SELECTION";

/** Whether the state holds the warning (one per patient; the display is one banner for all). */
export function hasTemporaryAnalysisWarning(warnings: SnvWarning[]): boolean {
	return warnings.some((warning) => warning.code === temporaryAnalysisCode);
}
