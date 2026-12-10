import type { PatientPaperModel } from "./patientPapers";

/** The label a paper shows in the column Status. */
export type PaperStatusKind = "loading" | "removing" | "notLoadable" | "changed" | "new" | "loaded";

/**
 * Which label a paper gets: "loading" while a load runs; "removing" for a paper
 * that falls away; "notLoadable" when the analyses are known and the chosen
 * one cannot be loaded (a new patient without analysis with SNV data); else
 * the state of the model.
 */
export function paperStatusKind(paper: PatientPaperModel, loading: boolean): PaperStatusKind {
	if (loading) return "loading";
	if (paper.state === "removing") return "removing";
	if (paper.analyses.status === "ready" && !paper.loadable) return "notLoadable";
	return paper.state;
}

/** The theme colour of a status; `grey` has no palette entry for chips, so it is the default chip. */
export const statusColors: Record<PaperStatusKind, "success" | "warning" | "info" | "error" | "grey"> = {
	loaded: "success",
	changed: "warning",
	new: "info",
	notLoadable: "error",
	removing: "grey",
	loading: "info",
};

/** The colour path of the stripe at the left edge of a paper (theme only). */
export function statusStripeColor(kind: PaperStatusKind): string {
	const color = statusColors[kind];
	return color === "grey" ? "grey.500" : `${color}.main`;
}
