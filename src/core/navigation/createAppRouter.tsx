import type { ComponentType } from "react";
import { createBrowserRouter, createMemoryRouter, Navigate, type RouteObject } from "react-router";
import type { NavigationConfig } from "../config/types";
import { logging } from "../logging/logging";
import type { Logger } from "../logging/types";
import { checkContributions } from "../plugins/checkContributions";
import { hasSidebar } from "../plugins/contributions";
import type { Contribution, PluginRegistry } from "../plugins/types";
import { AppFrame } from "./AppFrame";
import { NavigationNotice } from "./NavigationNotice";
import { NotFoundView } from "./NotFoundView";
import { collectMainEntries, orderEntries, resolveStart } from "./order";
import { PageHost } from "./PageHost";
import { viewKey } from "./paths";
import { resolveView } from "./resolveView";
import { SubLayout } from "./SubLayout";
import type { NavEntry } from "./types";

/** A page for development only, shown at `/dev/<owner id>/<name>` without a tab. */
export interface DevRoute {
	ownerId: string;
	name: string;
	/** Lazy import of the page; its default export is the component. */
	load: () => Promise<{ default: ComponentType }>;
}

export interface AppRouterOptions {
	registry: PluginRegistry;
	/** Contributions of the core itself; none yet. */
	coreContributions?: readonly Contribution[];
	/** Section `navigation` of the app config. */
	navigation?: NavigationConfig;
	/** Pages that `src/app` adds in development mode. */
	devRoutes?: readonly DevRoute[];
	/** For warnings in development; the logger of `core` by default. */
	logger?: Logger;
	/** Starts a router in memory at these locations instead of the browser (tests). */
	initialEntries?: string[];
}

export type AppRouterInstance = ReturnType<typeof createBrowserRouter>;

/** Names the core must not use for its own views: `/core/link/…` (STORY-011) and `/core/login` (STORY-005). */
const reservedCoreNames = ["link", "login"];

function listFor(navigation: NavigationConfig | undefined, slot: string): string[] | undefined {
	const list = navigation?.[slot];
	return Array.isArray(list) ? list : undefined;
}

/**
 * Builds the router of the application once the plugins have started; the
 * registry does not change afterwards. Every view of the core and of the
 * plugins hangs below one common route, the app frame, so a guard can be put
 * around it once (STORY-005). A path decides the view alone, so every view
 * survives a reload. Throws if a contribution of the core is invalid.
 */
export function createAppRouter({
	registry,
	coreContributions = [],
	navigation,
	devRoutes = [],
	logger = logging.forOrigin("core"),
	initialEntries,
}: AppRouterOptions): AppRouterInstance {
	const problems = checkContributions(coreContributions, { reservedNames: reservedCoreNames });
	if (problems.length > 0) throw new Error(`the contributions of the core are invalid: ${problems.join("; ")}`);

	const entries = collectMainEntries(registry.active(), coreContributions);
	const { ordered: tabs, skipped } = orderEntries(entries, listFor(navigation, "core.main"));
	const resolve = (pathname: string) => resolveView(pathname, { statuses: registry.statuses(), entries });
	const start = resolveStart(tabs, navigation?.start, (path) => resolve(path).kind === "available");

	if (import.meta.env.DEV) {
		for (const key of skipped) {
			logger.warn({ action: "navigation", message: `navigation.core.main lists '${key}', which is unknown or not active` });
		}
		if (start.unavailableStart !== undefined) {
			logger.warn({ action: "navigation", message: `navigation.start is '${start.unavailableStart}', which is not available` });
		}
	}

	const mainRoute = ({ ownerId, name, contribution }: NavEntry): RouteObject => ({
		path: `${ownerId}/${name}`,
		element: hasSidebar(contribution) ? (
			// The sidebar follows in this task; until then such a tab shows the notice.
			<NavigationNotice kind="no-views" />
		) : (
			<SubLayout key={viewKey(ownerId, name)} header={contribution.layout?.header === true}>
				<PageHost ownerId={ownerId} load={contribution.page} />
			</SubLayout>
		),
	});

	const devRoute = ({ ownerId, name, load }: DevRoute): RouteObject => ({
		path: `dev/${ownerId}/${name}`,
		element: (
			<SubLayout key={`dev/${viewKey(ownerId, name)}`} header={false}>
				<PageHost ownerId={ownerId} load={load} />
			</SubLayout>
		),
	});

	const routes: RouteObject[] = [
		{
			path: "/",
			element: <AppFrame tabs={tabs} />,
			children: [
				{
					index: true,
					// Replaces the entry in the history; the query of `/` is not carried along.
					element: start.to === undefined ? <NavigationNotice kind="no-views" /> : <Navigate to={start.to} replace />,
				},
				...tabs.map(mainRoute),
				...devRoutes.map(devRoute),
				{ path: "*", element: <NotFoundView resolve={resolve} /> },
			],
		},
	];

	return initialEntries ? createMemoryRouter(routes, { initialEntries }) : createBrowserRouter(routes);
}
