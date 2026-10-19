import {
	AppRouter,
	AuthProvider,
	LoginPage,
	MenuInfoProvider,
	PluginRegistryProvider,
	RootLayout,
	StoreProvider,
	useAuthMenuEntries,
	type MenuInfo,
} from "../core";
import { appVersion } from "./appVersion";
import type { StartResult } from "./startApp";

interface StartedViewProps {
	/** `undefined` while `startApp` is still running, for example while it waits for the backend. */
	started: StartResult | undefined;
}

/** The layout of a stopped start whose login exists: the app menu still offers the login or the logout. */
function StoppedLayout() {
	return <RootLayout menuEntries={useAuthMenuEntries()} />;
}

/**
 * Shows what `startApp` made of the start, always inside the `RootLayout` so that the app bar with
 * the switches for language and color scheme and the app menu is there in every state: the
 * application when the user is logged in (the router brings its own `RootLayout` with the tabs), the
 * login page when not, and an empty main area while the start is still running (the banner tells why
 * it takes long) or when it has stopped (the reason has been reported to the user as a dialog).
 * The app menu shows the version of this build in every state, the backend version and the links once
 * the app config is loaded. The providers for language, theme, and dialogs sit above it, in `main.tsx`.
 */
export function StartedView({ started }: StartedViewProps) {
	const info: MenuInfo = { frontendVersion: appVersion, backendVersion: started?.menu?.backendVersion, links: started?.menu?.links ?? {} };

	return <MenuInfoProvider info={info}>{content(started)}</MenuInfoProvider>;
}

function content(started: StartResult | undefined) {
	if (!started) return <RootLayout />;
	if (started.kind === "stopped") {
		return started.auth ? (
			<AuthProvider auth={started.auth}>
				<StoppedLayout />
			</AuthProvider>
		) : (
			<RootLayout />
		);
	}

	return (
		<AuthProvider auth={started.auth}>
			{started.kind === "login" ? (
				<LoginPage />
			) : (
				<PluginRegistryProvider registry={started.registry}>
					<StoreProvider store={started.store}>
						<AppRouter router={started.router} />
					</StoreProvider>
				</PluginRegistryProvider>
			)}
		</AuthProvider>
	);
}
