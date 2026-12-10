import { ListItemText, MenuItem, Select } from "@mui/material";
import { useTranslation } from "react-i18next";
import { molecularDataTestIds } from "../testIds";
import { analysisDate, analysisPipeline, analysisReferenceGenome, analysisSamples } from "./analysisDisplay";
import type { PatientPaperModel } from "./patientPapers";

const shortIdLength = 8;

/**
 * The choice of the analysis of a patient. An option reads "date · pipeline ·
 * reference genome · samples"; one without SNV data is greyed out and cannot be
 * chosen; the loaded one is marked. The chosen one shows its date; an analysis
 * that the list does not hold (the loaded one) shows a shortened id.
 */
export function AnalysisPicker({ paper, language, disabled, onChoose }: { paper: PatientPaperModel; language: string; disabled: boolean; onChoose: (analysisId: string) => void }) {
	const { t } = useTranslation("molecular-data");
	const analyses = paper.analyses.status === "ready" ? paper.analyses.analyses : [];
	const chosen = paper.chosenAnalysisId;
	const inList = chosen !== null && analyses.some((analysis) => analysis.analysis_id === chosen);
	const shown = (analysisId: string) => {
		const analysis = analyses.find((candidate) => candidate.analysis_id === analysisId);
		return analysis ? analysisDate(analysis, language) : analysisId.slice(0, shortIdLength);
	};
	const name = paper.display.name ?? paper.display.shortId;

	return (
		<Select
			size="small"
			fullWidth
			displayEmpty
			value={chosen ?? ""}
			disabled={disabled}
			onChange={(event) => onChoose(event.target.value)}
			renderValue={(value) => (value === "" ? "–" : shown(value))}
			inputProps={{ "aria-label": t("papers.analysis", { name }) }}
			data-testid={molecularDataTestIds.paperAnalysis(paper.patientId)}
		>
			{chosen !== null && !inList && <MenuItem value={chosen}>{`${chosen.slice(0, shortIdLength)} ${paper.loadedAnalysisId === chosen ? t("papers.loadedMark") : ""}`.trim()}</MenuItem>}
			{analyses.map((analysis) => {
				const text = [analysisDate(analysis, language), analysisPipeline(analysis), analysisReferenceGenome(analysis), analysisSamples(analysis)].join(" · ");
				const marks = [!analysis.has_snv_data && t("papers.noSnv"), analysis.analysis_id === paper.loadedAnalysisId && t("papers.loadedMark")].filter(Boolean).join(" ");
				return (
					<MenuItem key={analysis.analysis_id} value={analysis.analysis_id} disabled={!analysis.has_snv_data}>
						<ListItemText primary={marks ? `${text} ${marks}` : text} />
					</MenuItem>
				);
			})}
		</Select>
	);
}
