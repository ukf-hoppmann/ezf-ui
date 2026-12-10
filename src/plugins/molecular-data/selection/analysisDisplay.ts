import type { AnalysisSample, PatientAnalysis } from "../types";

/** What is shown for a missing value. */
const missing = "–";

const present = (value: string | null | undefined): value is string => value !== null && value !== undefined && value !== "";

/**
 * The analysis date: only `start_of_analysis`, as a medium date in the
 * language of the UI. Missing or invalid: a dash, never a substitute date.
 */
export function analysisDate(analysis: PatientAnalysis, language: string): string {
	if (!present(analysis.start_of_analysis)) return missing;
	const date = new Date(analysis.start_of_analysis);
	if (Number.isNaN(date.getTime())) return missing;
	return new Intl.DateTimeFormat(language, { dateStyle: "medium" }).format(date);
}

/** "name version"; only the part that exists; a dash if there is none. */
export function analysisPipeline(analysis: PatientAnalysis): string {
	const parts = [analysis.pipeline?.name, analysis.pipeline?.version].filter(present);
	return parts.length > 0 ? parts.join(" ") : missing;
}

/** The name of the reference genome, or a dash. */
export function analysisReferenceGenome(analysis: PatientAnalysis): string {
	const name = analysis.reference_genome?.name;
	return present(name) ? name : missing;
}

/** `sample_type (tissue_type, 60 %)`; what is `null` is left out; type and tissue are shown as delivered. */
function describeSample(sample: AnalysisSample): string {
	const details = [
		sample.tissue_type,
		sample.tumor_cell_content === null || sample.tumor_cell_content === undefined ? null : `${Math.round(sample.tumor_cell_content)} %`,
	].filter(present);
	const detail = details.join(", ");
	if (!present(sample.sample_type)) return detail;
	return detail ? `${sample.sample_type} (${detail})` : sample.sample_type;
}

/** The samples separated by " · "; no samples (or nothing to show): a dash. */
export function analysisSamples(analysis: PatientAnalysis): string {
	const texts = analysis.samples.map(describeSample).filter((text) => text !== "");
	return texts.length > 0 ? texts.join(" · ") : missing;
}
