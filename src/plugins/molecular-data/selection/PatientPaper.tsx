import { Alert, Box, Button, Paper, Typography } from "@mui/material";
import { useTranslation } from "react-i18next";
import { LoadingState } from "../../../shared";
import { molecularDataTestIds } from "../testIds";
import { analysisDate } from "./analysisDisplay";
import { paperStatusKind, statusStripeColor } from "./paperStatusKind";
import { paperColumns, paperGridColumns, type PaperColumnContext } from "./paperColumns";
import type { PatientPaperModel } from "./patientPapers";

/** The widths at which the papers break into two columns: below this the head row is gone. */
export const narrowBelow = "md";

export interface PatientPaperProps {
	paper: PatientPaperModel;
	/** A load runs: all papers are locked. */
	loading: boolean;
	onChoose: (patientId: string, analysisId: string) => void;
	onRemove: (patientId: string) => void;
	onRestore: (patientId: string) => void;
	onReset: (patientId: string) => void;
	onRetry: (patientId: string) => void;
}

const firstDetails = paperColumns.findIndex((column) => column.group === "details");
const lastDetails = paperColumns.map((column) => column.group).lastIndexOf("details");

/**
 * One patient: a MUI `Paper` over the full width with the columns of
 * `paperColumns` and a stripe at the left edge in the colour of the status.
 * While the analyses are asked for or failed, a `LoadingState` stands in place
 * of the details. Hints and their actions (reset, undo) stand under the row.
 */
export function PatientPaper({ paper, loading, onChoose, onRemove, onRestore, onReset, onRetry }: PatientPaperProps) {
	const { t, i18n } = useTranslation("molecular-data");
	const context: PaperColumnContext = { t, language: i18n.language, loading, onChoose, onRemove };
	const kind = paperStatusKind(paper, loading);
	const id = paper.patientId;
	const analysesKnown = paper.analyses.status === "ready";
	const loadedAnalysis = paper.analyses.status === "ready" ? paper.analyses.analyses.find((analysis) => analysis.analysis_id === paper.loadedAnalysisId) : undefined;
	const loadedText = loadedAnalysis ? analysisDate(loadedAnalysis, i18n.language) : (paper.loadedAnalysisId ?? "").slice(0, 8);
	const columns = paperColumns.map((column) => ({ column, hidden: !analysesKnown && column.group === "details" }));

	return (
		<Paper
			variant="outlined"
			data-testid={molecularDataTestIds.paper(id)}
			sx={{ p: 1.5, pl: 2, borderLeft: 6, borderLeftColor: statusStripeColor(kind), opacity: kind === "removing" ? 0.7 : 1 }}
		>
			<Box sx={{ display: "grid", alignItems: "center", columnGap: 2, rowGap: 1, gridTemplateColumns: { xs: "1fr 1fr", [narrowBelow]: paperGridColumns } }}>
				{columns.map(({ column, hidden }, index) => {
					if (hidden) {
						if (index !== firstDetails) return null;
						return (
							<Box key="analyses" sx={{ gridColumn: { xs: "1 / -1", [narrowBelow]: `${firstDetails + 1} / ${lastDetails + 2}` } }}>
								{paper.analyses.status === "pending" ? (
									<LoadingState state="loading" text={t("papers.analysesLoading")} testId={`${molecularDataTestIds.paper(id)}.loading`} />
								) : (
									<LoadingState state="failed" onRetry={() => onRetry(id)} testId={`${molecularDataTestIds.paper(id)}.failed`} retryTestId={molecularDataTestIds.paperRetry(id)} />
								)}
							</Box>
						);
					}
					return (
						<Box key={column.id} sx={{ minWidth: 0, display: "flex", flexDirection: "column" }}>
							<Typography variant="caption" color="text.secondary" sx={{ display: { xs: "block", [narrowBelow]: "none" } }}>
								{t(column.headerKey)}
							</Typography>
							{column.render(paper, context)}
						</Box>
					);
				})}
			</Box>
			{paper.state === "changed" && (
				<Alert severity="warning" variant="outlined" sx={{ mt: 1, py: 0 }}>
					{t("papers.hint.changed", { date: loadedText })} ·{" "}
					<Button size="small" disabled={loading} onClick={() => onReset(id)} data-testid={molecularDataTestIds.paperReset(id)}>
						{t("papers.hint.reset")}
					</Button>
				</Alert>
			)}
			{kind === "notLoadable" && paper.state !== "removing" && (
				<Alert severity="error" variant="outlined" sx={{ mt: 1, py: 0 }}>
					{t("papers.hint.notLoadable")}
				</Alert>
			)}
			{paper.state === "removing" && (
				<Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
					{t("papers.hint.removing")} ·{" "}
					<Button size="small" disabled={loading} onClick={() => onRestore(id)} data-testid={molecularDataTestIds.paperRestore(id)}>
						{t("papers.hint.restore")}
					</Button>
				</Typography>
			)}
		</Paper>
	);
}
