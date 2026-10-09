import { AppBar, Avatar, Box, Tab, Tabs, Toolbar, Typography } from "@mui/material";
import { useTranslation } from "react-i18next";
import { Link, Outlet, useLocation } from "react-router";
import { PluginErrorNotice } from "../plugins/PluginErrorNotice";
import { coreTestIds } from "../testIds";
import { parseViewPath, viewKey, viewPath } from "./paths";
import type { NavEntry } from "./types";

interface AppFrameProps {
	/** The tabs in their order. */
	tabs: readonly NavEntry[];
}

/**
 * Frame of the application: app bar with the logo and the tabs on top, the
 * current route below. Every view of the core and of the plugins lives below
 * this one route, so a guard can be put around it once. Needs a
 * `PluginRegistryProvider` above it; failed plugins are announced here once
 * after the start.
 */
export function AppFrame({ tabs }: AppFrameProps) {
	const { t } = useTranslation("core");
	const { pathname } = useLocation();
	const parsed = parseViewPath(pathname);
	const current = parsed?.name === undefined ? undefined : viewKey(parsed.ownerId, parsed.name);
	const selected = tabs.some(({ ownerId, name }) => viewKey(ownerId, name) === current) ? current : false;

	return (
		<Box data-testid={coreTestIds.rootLayout} sx={{ display: "flex", flexDirection: "column", minHeight: "100vh" }}>
			<AppBar position="static" data-testid={coreTestIds.appBar}>
				<Toolbar>
					<Typography component="h1" sx={{ mr: 4, display: "flex" }}>
						<Avatar src="/favicon/DNA_Ball_no_BG.png" alt={t("app.title")} />
					</Typography>
					<Tabs value={selected} textColor="inherit" indicatorColor="secondary" data-testid={coreTestIds.tabBar}>
						{tabs.map(({ ownerId, name, contribution }) => {
							const Icon = contribution.icon;
							return (
								<Tab
									key={viewKey(ownerId, name)}
									value={viewKey(ownerId, name)}
									component={Link}
									to={viewPath(ownerId, name)}
									icon={<Icon />}
									iconPosition="start"
									label={t(contribution.title, { ns: ownerId })}
									data-testid={coreTestIds.navTab(ownerId, name)}
								/>
							);
						})}
					</Tabs>
				</Toolbar>
			</AppBar>
			<Box component="main" aria-label={t("layout.main")} data-testid={coreTestIds.main} sx={{ flexGrow: 1 }}>
				<Outlet />
			</Box>
			<PluginErrorNotice />
		</Box>
	);
}
