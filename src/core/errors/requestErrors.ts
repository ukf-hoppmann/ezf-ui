import { backendMessageOf } from "../api/backendMessage";
import type { Modals } from "../modals/types";
import type { ReportError, ReportRequestError } from "./types";

interface RequestErrorDependencies {
	reportError: ReportError;
	modals: Pick<Modals, "alert">;
}

/**
 * Handles the error of a failed request as rule 4 of the core scope says:
 * `unauthorized` gets nothing extra (the login page takes over); an error
 * answer with a message of the backend is only shown, because the backend
 * logged it; everything else is reported through `reportError`.
 */
export function createRequestErrorReporter({ reportError, modals }: RequestErrorDependencies): ReportRequestError {
	return (error, { rejectedTitle, ...input }) => {
		if (typeof error === "object" && error !== null && "kind" in error && error.kind === "unauthorized") return Promise.resolve();
		const backend = backendMessageOf(error);
		if (backend) {
			return modals.alert({
				severity: "error",
				title: rejectedTitle,
				message: backend.message,
				details: backend.details === undefined ? undefined : [{ label: { key: "requestErrors.details" }, value: backend.details }],
			});
		}
		return reportError({ ...input, error });
	};
}
