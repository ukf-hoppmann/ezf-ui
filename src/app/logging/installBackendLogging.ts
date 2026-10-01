import { BackendSink, logging as defaultLogging, type BackendSinkOptions, type Logging } from "../../core";
import { mockLogBackend } from "./mockLogBackend";

interface InstallBackendLoggingOptions {
	logging?: Logging;
	/** Until the backend takes the new format (STORY-009): the mock that checks it. */
	fetch?: BackendSinkOptions["fetch"];
}

export interface BackendLogging {
	/** From now on entries go to the backend. */
	markLoggedIn(): void;
}

/**
 * Registers the output `backend` once at the start; it is never removed.
 * Nothing is sent before the login, also not entries remembered from that
 * time. Placeholder until STORY-005: `src/app` calls `markLoggedIn` once the
 * app config is loaded; STORY-005 replaces it with the real login state and
 * the backend address, and decides how to react to failures.
 */
export function installBackendLogging({
	logging = defaultLogging,
	fetch = mockLogBackend,
}: InstallBackendLoggingOptions = {}): BackendLogging {
	let loggedIn = false;
	const sink = new BackendSink({
		url: "persistLogFromUi",
		canSend: () => loggedIn,
		// The reaction to "unauthorized" and "unreachable" follows with STORY-005.
		onFailure: () => {},
		fetch,
	});
	logging.addSink(sink, { level: "warn" });

	return {
		markLoggedIn() {
			loggedIn = true;
		},
	};
}
