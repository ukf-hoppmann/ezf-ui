import { Box, Button, CircularProgress, Typography } from "@mui/material";
import { useTranslation } from "react-i18next";

export type LoadingStateProps =
	| {
			state: "loading";
			/** Default: the standard loading text of the namespace `shared`. */
			text?: string;
			testId: string;
	  }
	| {
			state: "failed";
			onRetry(): void;
			/** Default: the standard retry text of the namespace `shared`. */
			retryText?: string;
			retryTestId?: string;
			testId: string;
	  };

/**
 * What a page area shows instead of its content while the data loads
 * (spinner with text) and after the load failed (only a retry button). It
 * shows no error text: the failure is reported through
 * `useReportRequestError` with `display: "banner"`.
 */
export function LoadingState(props: LoadingStateProps) {
	const { t } = useTranslation("shared");

	if (props.state === "loading") {
		const text = props.text ?? t("loading.text");
		return (
			<Box data-testid={props.testId} sx={{ display: "flex", alignItems: "center", gap: 2 }}>
				<CircularProgress size={20} aria-label={text} />
				<Typography color="text.secondary">{text}</Typography>
			</Box>
		);
	}
	return (
		<Box data-testid={props.testId}>
			<Button variant="outlined" onClick={props.onRetry} data-testid={props.retryTestId}>
				{props.retryText ?? t("loading.retry")}
			</Button>
		</Box>
	);
}
