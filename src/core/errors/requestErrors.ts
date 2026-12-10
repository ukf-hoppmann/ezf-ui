import { backendMessageOf } from "../api/backendMessage";
import type { Banners } from "../banners/types";
import type { Logger } from "../logging/types";
import type { Modals } from "../modals/types";
import type { ReportError, ReportRequestError } from "./types";

interface RequestErrorDependencies {
	reportError: ReportError;
	modals: Pick<Modals, "alert">;
	banners: Pick<Banners, "show">;
	/** Logger of the origin; used for the log entry of a banner. */
	logger: Pick<Logger, "error">;
}

/** How long the banner of a failed load stays. */
const bannerAutoHideMs = 6000;

function detailRows(details: string | undefined) {
	return details === undefined ? undefined : [{ label: { key: "requestErrors.details" }, value: details }];
}

function kindOf(error: unknown): unknown {
	return typeof error === "object" && error !== null && "kind" in error ? error.kind : undefined;
}

/**
 * Handles the error of a failed request as rule 4 of the core scope says:
 * `unauthorized` gets nothing extra (the login page takes over); an error
 * answer with a message of the backend is only shown, because the backend
 * logged it; everything else is reported through `reportError`. With
 * `display: "banner"` (rule 4.3) the same cases end in a banner instead of a
 * dialog, and `unreachable` gets nothing either (the connection monitor shows
 * its own banner). A backend message with `display_handling` decides alone
 * (rule 4.1): `transient` is a banner that hides itself, `dismissable` a banner
 * with an X, `permanent` a dialog; the caller's `display` is ignored.
 */
export function createRequestErrorReporter({ reportError, modals, banners, logger }: RequestErrorDependencies): ReportRequestError {
	return (error, { rejectedTitle, display = "modal", ...input }) => {
		const kind = kindOf(error);
		if (kind === "unauthorized") return Promise.resolve();
		const backend = backendMessageOf(error);
		if (backend?.display) {
			const { severity, behavior } = backend.display;
			if (behavior === "permanent") {
				return modals.alert({ severity, title: rejectedTitle, message: backend.message, details: detailRows(backend.details) });
			}
			banners.show(
				behavior === "transient"
					? { severity, message: backend.message, autoHideMs: bannerAutoHideMs }
					: { severity, message: backend.message },
			);
			return Promise.resolve();
		}
		if (display === "banner") {
			if (kind === "unreachable") return Promise.resolve();
			if (backend) {
				banners.show({ severity: "error", message: backend.message, autoHideMs: bannerAutoHideMs });
			} else {
				const { userMessage, message, element, action, data } = input;
				const key = typeof userMessage === "string" ? userMessage : userMessage.key;
				logger.error({ element, action, data, userMessage: key, message: message ?? key, error });
				banners.show({ severity: "error", message: userMessage, autoHideMs: bannerAutoHideMs });
			}
			return Promise.resolve();
		}
		if (backend) {
			return modals.alert({
				severity: "error",
				title: rejectedTitle,
				message: backend.message,
				details: detailRows(backend.details),
			});
		}
		return reportError({ ...input, error });
	};
}
