import { Box, Button, LinearProgress, Typography } from "@mui/material";
import type { TFunction } from "i18next";
import { useTranslation } from "react-i18next";
import { PatientSearch, type Patient } from "../../patient";
import { LoadingState } from "../../../shared";
import { molecularDataTestIds } from "../testIds";
import { paperColumns, paperGridColumns } from "./paperColumns";
import { PatientPaper, narrowBelow, type PatientPaperProps } from "./PatientPaper";
import type { BlockReason, LoadReadiness, PatientPaperModel } from "./patientPapers";

/** What the section shows of the loaded state: how many are loaded and when. */
export type LoadedSummary = { count: number; loadedAt: string };

export interface PatientPapersProps extends Omit<PatientPaperProps, "paper"> {
	/** The state of the loaded state's request: its first answer or its failure replaces the papers. */
	stateStatus: "pending" | "error" | "ready";
	onRetryState: () => void;
	papers: PatientPaperModel[];
	summary: LoadedSummary | null;
	readiness: LoadReadiness;
	onAdd: (patient: Patient) => void;
	onLoad: () => void;
	onDiscard: () => void;
}

/** The names of the patients a reason talks about. */
function namesOf(papers: PatientPaperModel[], ids: string[]): string {
	return ids.map((id) => papers.find((paper) => paper.patientId === id)).map((paper) => paper?.display.name ?? paper?.display.shortId ?? "").join(", ");
}

function reasonText(reason: BlockReason, papers: PatientPaperModel[], t: TFunction): string {
	if ("patientIds" in reason) return t(`load.blocked.${reason.kind}`, { names: namesOf(papers, reason.patientIds) });
	return t(`load.blocked.${reason.kind}`);
}

/**
 * The section "Patients": head with summary and search, the head row of the
 * columns, one paper per patient, then "load changes" and "discard changes"
 * with the reason why loading is blocked. The logic is in the model
 * (`patientPapers`) and the hook that feeds this component.
 */
export function PatientPapers(props: PatientPapersProps) {
	const { t, i18n } = useTranslation("molecular-data");
	const { papers, summary, readiness, loading } = props;
	const changes = papers.filter((paper) => paper.state !== "loaded").length;
	const time = summary ? new Intl.DateTimeFormat(i18n.language, { dateStyle: "medium", timeStyle: "short" }).format(new Date(summary.loadedAt)) : "";

	return (
		<Box component="section" aria-label={t("papers.title")} data-testid={molecularDataTestIds.patientPapers} sx={{ display: "flex", flexDirection: "column", gap: 1.5 }}>
			<Box sx={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: 2 }}>
				<Typography variant="subtitle1" component="h2">
					{t("papers.title")}
				</Typography>
				{summary && <Typography variant="body2" color="text.secondary">{t("papers.summary", { count: summary.count, time })}</Typography>}
				{changes > 0 && <Typography variant="body2" color="warning.main">{t("papers.changes", { count: changes })}</Typography>}
				<Box sx={{ ml: "auto", minWidth: 280 }}>
					<PatientSearch onPick={props.onAdd} disabled={loading} testId={molecularDataTestIds.patientSearch} />
				</Box>
			</Box>
			{props.stateStatus === "pending" && <LoadingState state="loading" testId={molecularDataTestIds.patientPapers + ".loading"} />}
			{props.stateStatus === "error" && <LoadingState state="failed" onRetry={props.onRetryState} testId={molecularDataTestIds.patientPapers + ".failed"} retryTestId={molecularDataTestIds.loadedStateRetry} />}
			{props.stateStatus === "ready" && papers.length === 0 && (
				<Typography color="text.secondary" data-testid={molecularDataTestIds.nothingLoaded}>
					{loading ? t("load.progress") : t("state.none")}
				</Typography>
			)}
			{props.stateStatus === "ready" && papers.length > 0 && (
				<>
					<Box
						aria-hidden
						sx={{ display: { xs: "none", [narrowBelow]: "grid" }, columnGap: 2, px: 2, pl: 2.75, gridTemplateColumns: paperGridColumns }}
					>
						{paperColumns.map((column) => (
							<Typography key={column.id} variant="caption" color="text.secondary">
								{column.id === "remove" ? "" : t(column.headerKey)}
							</Typography>
						))}
					</Box>
					{papers.map((paper) => (
						<PatientPaper key={paper.patientId} {...props} paper={paper} />
					))}
					<Box sx={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: 2, mt: 1 }}>
						<Button variant="contained" disabled={!readiness.ready} onClick={props.onLoad} data-testid={molecularDataTestIds.loadChanges}>
							{t("load.changes")}
						</Button>
						<Button variant="outlined" disabled={loading || changes === 0} onClick={props.onDiscard} data-testid={molecularDataTestIds.discardChanges}>
							{t("load.discard")}
						</Button>
						<Typography variant="body2" color="text.secondary" data-testid={readiness.ready ? undefined : molecularDataTestIds.loadBlockedReason}>
							{readiness.ready ? t("load.reloadAll") : readiness.reasons.map((reason) => reasonText(reason, papers, t)).join(" ")}
						</Typography>
					</Box>
				</>
			)}
			{loading && (
				<Box data-testid={molecularDataTestIds.loadProgress}>
					<Typography variant="body2" color="text.secondary" sx={{ mb: 0.5 }}>
						{t("load.progress")}
					</Typography>
					<LinearProgress />
				</Box>
			)}
		</Box>
	);
}
