import { Box, Button, Typography } from "@mui/material";
import { useEffect } from "react";
import { useTranslation } from "react-i18next";
import { useAppDispatch, useAppSelector, usePageHeader, useReportRequestError } from "../../../core";
import { LoadingState } from "../../../shared";
import { useGetVersionQuery } from "../api";
import { exampleCountUp, selectExampleCount } from "../state/counterSlice";
import { exampleTestIds } from "../testIds";

/**
 * The page of the tab `overview`: fills the header of its main route, shows a
 * text, a counter from the store, and the version of the backend from the own
 * API (`LoadingState` while loading and after a failed request, which is reported as a banner).
 */
export default function OverviewPage() {
	const { t } = useTranslation("example");
	const count = useAppSelector(selectExampleCount);
	const dispatch = useAppDispatch();
	const { data: version, isError, error, refetch } = useGetVersionQuery();
	const reportRequestError = useReportRequestError();
	const loadError = isError ? error : undefined;
	const failedText = t("overview.backendVersion.failed");
	useEffect(() => {
		if (loadError) void reportRequestError(loadError, { display: "banner", action: "load-version", message: "loading the backend version failed", userMessage: failedText });
	}, [loadError, reportRequestError, failedText]);
	usePageHeader(
		<Typography variant="h5" component="h2" sx={{ p: 2 }}>
			{t("overview.header")}
		</Typography>,
	);

	return (
		<Box sx={{ p: 2 }}>
			<Typography>{t("overview.text")}</Typography>
			<Typography sx={{ mt: 2 }}>
				{t("overview.counter")}: <span data-testid={exampleTestIds.counterValue}>{count}</span>
			</Typography>
			<Button variant="outlined" sx={{ mt: 1 }} data-testid={exampleTestIds.counterButton} onClick={() => dispatch(exampleCountUp())}>
				{t("overview.countUp")}
			</Button>
			<Box sx={{ mt: 2, display: "flex", alignItems: "center", gap: 1 }}>
				<Typography>{t("overview.backendVersion.label")}:</Typography>
				{version !== undefined ? (
					<Typography component="span" data-testid={exampleTestIds.backendVersion}>
						{version}
					</Typography>
				) : isError ? (
					<LoadingState state="failed" onRetry={() => void refetch()} testId={exampleTestIds.backendVersion} retryTestId={exampleTestIds.backendVersionRetry} />
				) : (
					<LoadingState state="loading" testId={exampleTestIds.backendVersion} />
				)}
			</Box>
		</Box>
	);
}
