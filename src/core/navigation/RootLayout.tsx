import { AppBar, Box, Toolbar } from "@mui/material";
import type { ReactNode } from "react";
import { useTranslation } from "react-i18next";
import { BannerHost } from "../banners/BannerHost";
import { coreTestIds } from "../testIds";
import type { MenuEntry } from "../menu/types";
import { AppBarControls } from "./AppBarControls";
import { AppLogo } from "./AppLogo";

interface RootLayoutProps {
	/** Between the logo and the switches. Only a logged-in user has routes, so only then are there tabs. */
	tabs?: ReactNode;
	/** The entries of the app menu behind the logo (login or logout, Superset); the version line is always there. */
	menuEntries?: readonly MenuEntry[];
	/** What the main area shows: the routes of the application, the login, or nothing. */
	children?: ReactNode;
}

const noEntries: readonly MenuEntry[] = [];

/**
 * The layout of the whole application, the same in every state of the start: the app bar with the
 * logo (the button of the app menu), the tabs, and the switches for language and color scheme,
 * below it the main area. The layout is exactly as high as the window and never scrolls itself; the
 * main area gets what the app bar leaves, and what stands in it fills that room (`SubLayout`) or
 * scrolls inside it. The banners (`BannerHost`) float over it at the bottom edge and take no room,
 * so nothing moves when one comes or goes. It knows
 * neither a router nor the plugin registry nor the login, so it also works before the login and when
 * the start has stopped; what depends on them comes in as `tabs`, `menuEntries`, and `children`.
 */
export function RootLayout({ tabs, menuEntries = noEntries, children }: RootLayoutProps) {
	const { t } = useTranslation("core");

	return (
		<Box data-testid={coreTestIds.rootLayout} sx={{ display: "flex", flexDirection: "column", height: "100dvh" }}>
			<AppBar position="static" data-testid={coreTestIds.appBar}>
				<Toolbar>
					<AppLogo menuEntries={menuEntries} />
					{tabs}
					<Box sx={{ flexGrow: 1 }} />
					<AppBarControls />
				</Toolbar>
			</AppBar>
			<Box component="main" aria-label={t("layout.main")} data-testid={coreTestIds.main} sx={{ flex: 1, minHeight: 0, display: "flex", flexDirection: "column", overflow: "auto" }}>
				{children}
			</Box>
			<BannerHost />
		</Box>
	);
}
