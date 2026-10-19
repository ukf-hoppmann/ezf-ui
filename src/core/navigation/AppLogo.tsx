import { Box, Typography } from "@mui/material";
import { useTranslation } from "react-i18next";
import { AppMenu } from "../menu/AppMenu";
import type { MenuEntry } from "../menu/types";

/** Hidden from the eye, still read by screen readers (the pattern of MUI's `visuallyHidden`). */
const visuallyHidden = {
	border: 0,
	clip: "rect(0 0 0 0)",
	height: "1px",
	margin: "-1px",
	overflow: "hidden",
	padding: 0,
	position: "absolute",
	whiteSpace: "nowrap",
	width: "1px",
} as const;

interface AppLogoProps {
	menuEntries: readonly MenuEntry[];
}

/**
 * The logo in the app bar: the button of the app menu. The app title stays the heading of the page
 * for screen readers; shared by every state of the start through `RootLayout`.
 */
export function AppLogo({ menuEntries }: AppLogoProps) {
	const { t } = useTranslation("core");

	return (
		<Box sx={{ display: "flex", alignItems: "center" }}>
			<Typography component="h1" sx={visuallyHidden}>
				{t("app.title")}
			</Typography>
			<AppMenu entries={menuEntries} />
		</Box>
	);
}
