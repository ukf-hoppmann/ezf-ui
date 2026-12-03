import { Box, Paper, Table, TableBody, TableCell, TableHead, TableRow, Typography } from "@mui/material";
import { useEffect } from "react";
import { useTranslation } from "react-i18next";
import { useReportRequestError } from "../../../core";
import { LoadingState } from "../../../shared";
import { molecularDataTestIds } from "../testIds";
import { patientDisplay } from "./patientDisplay";
import { useLoadedState } from "./useLoadedState";

/**
 * Shows what the backend has loaded for the session: status, patients (name,
 * PIZ, analysis), number of variants, time; "nothing loaded" when the cache is
 * empty. It reads the state itself with `useLoadedState`. A failed request is
 * never shown as "nothing loaded": the placeholder offers to try again, and
 * the failure is reported as a banner (rule 4.3 of `core.md`).
 */
export function LoadedStatePanel() {
	const { t, i18n } = useTranslation("molecular-data");
	const state = useLoadedState();
	const reportRequestError = useReportRequestError();
	const failure = state.status === "error" ? state.error : undefined;

	useEffect(() => {
		if (failure === undefined) return;
		void reportRequestError(failure, { display: "banner", action: "load-snv-state", message: "loading the loaded state failed", userMessage: t("state.failed") });
	}, [failure, reportRequestError, t]);

	return (
		<Paper component="section" aria-label={t("state.title")} sx={{ p: 2.5 }} data-testid={molecularDataTestIds.loadedState}>
			<Typography variant="subtitle1" component="h2" sx={{ mb: 1.5 }}>
				{t("state.title")}
			</Typography>
			{state.status === "pending" && <LoadingState state="loading" testId={molecularDataTestIds.loadedState + ".loading"} />}
			{state.status === "error" && <LoadingState state="failed" onRetry={state.retry} testId={molecularDataTestIds.loadedState + ".failed"} retryTestId={molecularDataTestIds.loadedStateRetry} />}
			{state.status === "none" && (
				<Typography color="text.secondary" data-testid={molecularDataTestIds.nothingLoaded}>
					{state.loading ? t("load.progress") : t("state.none")}
				</Typography>
			)}
			{state.status === "loaded" && (
				<>
					<Box sx={{ display: "flex", flexWrap: "wrap", columnGap: 4, mb: 1.5 }}>
						<span>
							<b>{t("state.status")}:</b> {state.loading ? t("state.reloading") : t("state.statusLoaded")}
						</span>
						<span>
							<b>{t("state.variants")}:</b> {new Intl.NumberFormat(i18n.language).format(state.variant_count)}
						</span>
						<span>
							<b>{t("state.loadedAt")}:</b> {new Intl.DateTimeFormat(i18n.language, { dateStyle: "medium", timeStyle: "short" }).format(new Date(state.loaded_at))}
						</span>
					</Box>
					<Table size="small">
						<TableHead>
							<TableRow>
								<TableCell>{t("state.name")}</TableCell>
								<TableCell>{t("state.piz")}</TableCell>
								<TableCell>{t("state.analysis")}</TableCell>
							</TableRow>
						</TableHead>
						<TableBody>
							{state.patients.map((patient) => {
								const shown = patientDisplay(patient);
								return (
									<TableRow key={patient.patient_id} data-testid={molecularDataTestIds.loadedPatient(patient.patient_id)}>
										<TableCell>{shown.name ?? shown.shortId}</TableCell>
										<TableCell>{shown.piz ?? "–"}</TableCell>
										<TableCell>{patient.analysis_id}</TableCell>
									</TableRow>
								);
							})}
						</TableBody>
					</Table>
				</>
			)}
		</Paper>
	);
}
