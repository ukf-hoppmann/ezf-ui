import type { SnvWarning } from "../types";
import { hasTemporaryAnalysisWarning } from "./temporaryAnalysisWarning";

/**
 * A banner that the warnings of the state ask for. `analysis` has its own
 * texts, `mismatch` shows the message of the backend as it is (rule 2.4 of the
 * scope: told apart by `code`, the text is only shown, never read).
 */
export type WarningBanner = { kind: "analysis" } | { kind: "mismatch"; message: string };

/** What the warnings of a state lead to: the banners to show and the codes that only go to the log. */
export interface WarningDisplay {
	banners: WarningBanner[];
	/** Codes (never messages or ids) that only an administrator can act on: they are logged, not shown. */
	logOnly: string[];
}

const mismatchCode = "GENERAL_ANNOTATION_MISMATCH";
const emptyPatientSpecificCode = "PATIENT_SPECIFIC_ANNOTATIONS_EMPTY";

/**
 * Decides, from the warnings of the loaded state, which banners are shown: at
 * most one per kind, however many warnings the backend sent. Codes it does not
 * know are ignored.
 */
export function warningBanners(warnings: SnvWarning[]): WarningDisplay {
	const banners: WarningBanner[] = [];
	if (hasTemporaryAnalysisWarning(warnings)) banners.push({ kind: "analysis" });
	const mismatch = warnings.find((warning) => warning.code === mismatchCode);
	if (mismatch) banners.push({ kind: "mismatch", message: mismatch.message });
	const logOnly = warnings.some((warning) => warning.code === emptyPatientSpecificCode) ? [emptyPatientSpecificCode] : [];
	return { banners, logOnly };
}
