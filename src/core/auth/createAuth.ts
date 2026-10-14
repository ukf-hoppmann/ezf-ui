import { AuthCheckError } from "./AuthCheckError";
import type { Auth, AuthState } from "./types";

export interface CreateAuthOptions {
	/** Complete address of the backend (`api.url`). */
	url: string;
	/** The global `fetch` by default. */
	fetch?: (url: string, init: RequestInit) => Promise<Response>;
}

/** 401 and 407 both mean "not logged in", as in `src_old` (a browser reported 407 in this case). */
const unauthorizedStatuses = [401, 407];

/** Creates the login of the application; `src/app` does this once and hands it on. */
export function createAuth({ url, fetch = (input, init) => globalThis.fetch(input, init) }: CreateAuthOptions): Auth {
	let state: AuthState = "unknown";
	const listeners = new Set<() => void>();

	const setState = (next: AuthState) => {
		if (state === next) return;
		state = next;
		for (const listener of [...listeners]) listener();
	};

	return {
		getState: () => state,

		subscribe(listener) {
			listeners.add(listener);
			return () => {
				listeners.delete(listener);
			};
		},

		async check() {
			let response: Response;
			try {
				response = await fetch(`${url}/isAuthenticated`, { credentials: "include" });
			} catch (cause) {
				throw new AuthCheckError("unreachable", "the backend could not be requested", cause);
			}
			if (response.status === 200) setState("authenticated");
			else if (unauthorizedStatuses.includes(response.status)) setState("unauthenticated");
			else throw new AuthCheckError("unexpected", `/isAuthenticated answered with HTTP status ${response.status}`);
			return state;
		},

		unauthorized() {
			setState("unauthenticated");
		},
	};
}
