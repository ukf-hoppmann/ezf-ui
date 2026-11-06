import { describe, expect, it, vi } from "vitest";
import { createRequestErrorReporter } from "../../../../../src/core/errors/requestErrors";
import type { ReportErrorInput } from "../../../../../src/core/errors/types";
import { createModals } from "../../../../../src/core/modals/createModals";

function setup() {
	const modals = createModals();
	const alert = vi.spyOn(modals, "alert").mockResolvedValue(undefined);
	const reportError = vi.fn<(input: ReportErrorInput) => Promise<void>>(() => Promise.resolve());
	return { alert, reportError, report: createRequestErrorReporter({ reportError, modals }) };
}

const input = { action: "save", message: "saving failed", userMessage: { key: "test:failed" }, rejectedTitle: { key: "test:rejected" } };

describe("createRequestErrorReporter", () => {
	it("does nothing for unauthorized: no log, no dialog", async () => {
		const { alert, reportError, report } = setup();

		await report({ status: 401, data: null, kind: "unauthorized" }, input);

		expect(reportError).not.toHaveBeenCalled();
		expect(alert).not.toHaveBeenCalled();
	});

	it("shows the backend's message of an error answer as a dialog without a log entry", async () => {
		const { alert, reportError, report } = setup();

		await report({ status: 403, data: { userMessage: "Keine Berechtigung", detailedMessage: "role missing" } }, input);

		expect(reportError).not.toHaveBeenCalled();
		expect(alert).toHaveBeenCalledWith({
			severity: "error",
			title: { key: "test:rejected" },
			message: "Keine Berechtigung",
			details: [{ label: { key: "requestErrors.details" }, value: "role missing" }],
		});
	});

	it("leaves out the details row when the backend sends no detailed message", async () => {
		const { alert, report } = setup();

		await report({ status: 400, data: { userMessage: "PIZ existiert" } }, input);

		expect(alert).toHaveBeenCalledWith({ severity: "error", title: { key: "test:rejected" }, message: "PIZ existiert", details: undefined });
	});

	it("reports unreachable through reportError, also when its body has a message", async () => {
		const { alert, reportError, report } = setup();
		const error = { status: 503, data: { userMessage: "down" }, kind: "unreachable" };

		await report(error, input);

		expect(alert).not.toHaveBeenCalled();
		expect(reportError).toHaveBeenCalledWith({ action: "save", message: "saving failed", userMessage: { key: "test:failed" }, error });
	});

	it("reports an error answer without a message and any other error through reportError", async () => {
		const { alert, reportError, report } = setup();
		const answer = { status: 400, data: null };
		const thrown = new Error("no form");

		await report(answer, input);
		await report(thrown, input);

		expect(alert).not.toHaveBeenCalled();
		expect(reportError.mock.calls.map(([call]) => call.error)).toEqual([answer, thrown]);
		expect(reportError.mock.calls[0]?.[0]).not.toHaveProperty("rejectedTitle");
	});
});
