import { Box, Button, LinearProgress, Paper, Typography } from "@mui/material";
import { useTranslation } from "react-i18next";
import { PatientSearch } from "../../patient";
import { LoadOutcome } from "../loading/LoadOutcome";
import { useLoadPatients } from "../loading/useLoadPatients";
import { molecularDataTestIds } from "../testIds";
import { PatientChips } from "./PatientChips";
import { usePatientSelection } from "./usePatientSelection";

/**
 * The loading area: search patients, collect them as chips, load them. After
 * a load that loaded data the chips are emptied; after one that loaded
 * nothing they stay and the result names the patients without analysis. The
 * choice is not saved (rule 4.4 of the scope).
 */
export function PatientSelection() {
	const { t } = useTranslation("molecular-data");
	const selection = usePatientSelection();
	const { load, loading } = useLoadPatients();

	const startLoad = async () => {
		const result = await load(selection.ids);
		if (result?.status === "loaded") selection.clear();
	};

	return (
		<Paper component="section" aria-label={t("select.title")} sx={{ p: 2.5 }}>
			<Typography variant="subtitle1" component="h2" sx={{ mb: 1.5 }}>
				{t("select.title")}
			</Typography>
			<PatientSearch onPick={selection.add} disabled={loading} testId={molecularDataTestIds.patientSearch} />
			<Box sx={{ mt: 2 }}>
				<PatientChips patients={selection.patients} onRemove={selection.remove} disabled={loading} />
			</Box>
			<Box sx={{ mt: 2, display: "flex", alignItems: "center", gap: 2 }}>
				<Button variant="contained" onClick={startLoad} disabled={selection.ids.length === 0 || loading} data-testid={molecularDataTestIds.loadButton}>
					{t("load.button")}
				</Button>
				<Typography variant="body2" color="text.secondary">
					{t("select.count", { count: selection.ids.length })}
				</Typography>
			</Box>
			{loading && (
				<Box sx={{ mt: 2 }} data-testid={molecularDataTestIds.loadProgress}>
					<Typography variant="body2" color="text.secondary" sx={{ mb: 0.5 }}>
						{t("load.progress")}
					</Typography>
					<LinearProgress />
				</Box>
			)}
			<LoadOutcome patients={selection.patients} />
		</Paper>
	);
}
