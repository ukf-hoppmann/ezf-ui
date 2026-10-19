import { useMemo } from "react";
import type { MenuEntry } from "../menu/types";
import { useAuth } from "./useAuth";

/**
 * The entry of the login in the app menu, following its state: logout for a logged-in user, login
 * for one who is not, nothing while the state is unknown. Needs an `AuthProvider`.
 */
export function useAuthMenuEntries(): readonly MenuEntry[] {
	const { state, login, logout } = useAuth();

	return useMemo(() => {
		if (state === "authenticated") return [{ owner: "core", name: "logout", title: "auth.logout", onSelect: () => void logout() }];
		if (state === "unauthenticated") return [{ owner: "core", name: "login", title: "auth.login", onSelect: () => void login() }];
		return [];
	}, [state, login, logout]);
}
