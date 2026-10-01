import { AppBar, Box, Toolbar, Typography } from "@mui/material";
import { useTranslation } from "react-i18next";
import { PluginErrorNotice } from "../plugins/PluginErrorNotice";
import { coreTestIds } from "../testIds";

/**
 * Frame of the application: app bar on top, main area below. The main area
 * stays empty until routes arrive (STORY-004). Needs a `PluginRegistryProvider`
 * above it; failed plugins are announced here once after the start.
 */
export function RootLayout() {
	const { t } = useTranslation("core");

	return (
		<Box data-testid={coreTestIds.rootLayout} sx={{ display: "flex", flexDirection: "column", minHeight: "100vh" }}>
			<AppBar position="static" data-testid={coreTestIds.appBar}>
				<Toolbar>
					<Typography variant="h6" component="h1">
						{t("app.title")}
					</Typography>
				</Toolbar>
			</AppBar>
			<Box component="main" aria-label={t("layout.main")} data-testid={coreTestIds.main} sx={{ flexGrow: 1 }} />
			<PluginErrorNotice />
		</Box>
	);
}
