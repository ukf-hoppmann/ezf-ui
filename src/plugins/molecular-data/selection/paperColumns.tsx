import { IconButton, Typography } from "@mui/material";
import type { ReactNode } from "react";
import type { TFunction } from "i18next";
import { molecularDataTestIds } from "../testIds";
import { AnalysisPicker } from "./AnalysisPicker";
import { analysisPipeline, analysisReferenceGenome, analysisSamples } from "./analysisDisplay";
import { PaperStatus } from "./PaperStatus";
import type { PatientPaperModel } from "./patientPapers";
import type { PatientAnalysis } from "../types";

/** What a column needs besides the paper. */
export interface PaperColumnContext {
	t: TFunction;
	language: string;
	/** A load runs: the paper is locked. */
	loading: boolean;
	onChoose: (patientId: string, analysisId: string) => void;
	onRemove: (patientId: string) => void;
}

/**
 * `identity` and `actions` stay when the analyses are not there (asking or
 * failed); the `details` columns are replaced by the placeholder then.
 */
export type PaperColumnGroup = "identity" | "details" | "actions";

export interface PaperColumn {
	id: "patient" | "status" | "date" | "pipeline" | "genome" | "samples" | "remove";
	/** Key of the head text (namespace `molecular-data`). */
	headerKey: string;
	group: PaperColumnGroup;
	/** The width in the shared grid. */
	width: string;
	render: (paper: PatientPaperModel, context: PaperColumnContext) => ReactNode;
}

/** The chosen analysis, if the list holds it. */
function chosenAnalysis(paper: PatientPaperModel): PatientAnalysis | undefined {
	if (paper.analyses.status !== "ready") return undefined;
	return paper.analyses.analyses.find((analysis) => analysis.analysis_id === paper.chosenAnalysisId);
}

const text = (value: ReactNode) => <Typography variant="body2">{value}</Typography>;

/**
 * The columns of the papers, in order. The head row and every paper use this
 * one list and the one grid made of its widths, so the columns line up. To
 * change what a paper shows, change this list.
 */
export const paperColumns: PaperColumn[] = [
	{
		id: "patient",
		headerKey: "papers.column.patient",
		group: "identity",
		width: "minmax(160px, 1.3fr)",
		render: (paper, { t }) => (
			<>
				<Typography variant="body2" sx={{ fontWeight: 500, textDecoration: paper.state === "removing" ? "line-through" : "none" }}>
					{paper.display.name ?? paper.display.shortId}
				</Typography>
				{paper.display.piz && (
					<Typography variant="caption" color="text.secondary">
						{t("papers.piz", { piz: paper.display.piz })}
					</Typography>
				)}
			</>
		),
	},
	{ id: "status", headerKey: "papers.column.status", group: "identity", width: "132px", render: (paper, { loading }) => <PaperStatus paper={paper} loading={loading} /> },
	{
		id: "date",
		headerKey: "papers.column.date",
		group: "details",
		width: "minmax(150px, 1.2fr)",
		render: (paper, { language, loading, onChoose }) => (
			<AnalysisPicker paper={paper} language={language} disabled={loading || paper.state === "removing"} onChoose={(analysisId) => onChoose(paper.patientId, analysisId)} />
		),
	},
	{ id: "pipeline", headerKey: "papers.column.pipeline", group: "details", width: "minmax(100px, 1fr)", render: (paper) => text(chosenAnalysis(paper) ? analysisPipeline(chosenAnalysis(paper)!) : "–") },
	{ id: "genome", headerKey: "papers.column.genome", group: "details", width: "minmax(90px, 0.8fr)", render: (paper) => text(chosenAnalysis(paper) ? analysisReferenceGenome(chosenAnalysis(paper)!) : "–") },
	{ id: "samples", headerKey: "papers.column.samples", group: "details", width: "minmax(140px, 1.6fr)", render: (paper) => text(chosenAnalysis(paper) ? analysisSamples(chosenAnalysis(paper)!) : "–") },
	{
		id: "remove",
		headerKey: "papers.column.remove",
		group: "actions",
		width: "48px",
		render: (paper, { t, loading, onRemove }) => (
			<IconButton
				size="small"
				disabled={loading || paper.state === "removing"}
				onClick={() => onRemove(paper.patientId)}
				aria-label={t("papers.remove", { name: paper.display.name ?? paper.display.shortId })}
				data-testid={molecularDataTestIds.paperRemove(paper.patientId)}
			>
				<span aria-hidden>✕</span>
			</IconButton>
		),
	},
];

/** The grid of the head row and of every paper (wide screens). */
export const paperGridColumns = paperColumns.map((column) => column.width).join(" ");
