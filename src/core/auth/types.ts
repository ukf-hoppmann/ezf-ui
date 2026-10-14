/** `unknown` until the check at the start; no user data is kept (the backend does not hand out any). */
export type AuthState = "unknown" | "authenticated" | "unauthenticated";

/** The login of the application. Lives outside the store because it is needed before the plugins. */
export interface Auth {
	getState(): AuthState;
	/** For `useSyncExternalStore`; returns the function that removes the listener. */
	subscribe(listener: () => void): () => void;
	/** Asks the backend once per page load. Throws `AuthCheckError` if the answer cannot be used. */
	check(): Promise<AuthState>;
	/** A request got 401 or 407: the login is over. Many reports act like one. */
	unauthorized(): void;
}
