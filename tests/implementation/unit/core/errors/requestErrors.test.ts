import { describe, expect, it, vi } from "vitest";
import { createRequestErrorReporter } from "../../../../../src/core/errors/requestErrors";
import type { ReportErrorInput } from "../../../../../src/core/errors/types";
import { createBanners } from "../../../../../src/core/banners/createBanners";
import type { Logger } from "../../../../../src/core/logging/types";
import { createModals } from "../../../../../src/core/modals/createModals";

function setup() {
	const modals = createModals();
	const alert = vi.spyOn(modals, "alert").mockResolvedValue(undefined);
	const reportError = vi.fn<(input: ReportErrorInput) => Promise<void>>(() => Promise.resolve());
	const banners = createBanners();
	const show = vi.spyOn(banners, "show");
	const logger = { debug: vi.fn(), info: vi.fn(), warn: vi.fn(), error: vi.fn() } satisfies Record<keyof Logger, unknown>;
	return { alert, reportError, show, logger, report: createRequestErrorReporter({ reportError, modals, banners, logger: logger as unknown as Logger }) };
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

	describe('display "banner"', () => {
		const banner = { ...input, display: "banner" as const };

		it("does nothing for unauthorized and unreachable: no log, no dialog, no banner", async () => {
			const { alert, reportError, show, logger, report } = setup();

			await report({ status: 401, data: null, kind: "unauthorized" }, banner);
			await report({ status: 503, data: { userMessage: "down" }, kind: "unreachable" }, banner);

			expect(show).not.toHaveBeenCalled();
			expect(alert).not.toHaveBeenCalled();
			expect(reportError).not.toHaveBeenCalled();
			expect(logger.error).not.toHaveBeenCalled();
		});

		it("shows the backend's message as a banner without a log entry", async () => {
			const { alert, reportError, show, logger, report } = setup();

			await report({ status: 403, data: { userMessage: "Keine Berechtigung" } }, banner);

			expect(show).toHaveBeenCalledWith({ severity: "error", message: "Keine Berechtigung", autoHideMs: 6000 });
			expect(logger.error).not.toHaveBeenCalled();
			expect(alert).not.toHaveBeenCalled();
			expect(reportError).not.toHaveBeenCalled();
		});

		it("logs one error entry and shows the own message as a banner for any other failure", async () => {
			const { alert, reportError, show, logger, report } = setup();
			const error = new Error("no form");

			await report(error, { action: "load", message: "loading failed", userMessage: "Konnte nicht geladen werden", display: "banner" });

			expect(logger.error).toHaveBeenCalledTimes(1);
			expect(logger.error).toHaveBeenCalledWith({
				action: "load",
				message: "loading failed",
				userMessage: "Konnte nicht geladen werden",
				error,
			});
			expect(show).toHaveBeenCalledWith({ severity: "error", message: "Konnte nicht geladen werden", autoHideMs: 6000 });
			expect(alert).not.toHaveBeenCalled();
			expect(reportError).not.toHaveBeenCalled();
		});

		it("logs the key of an i18n message and keeps the text for the banner", async () => {
			const { show, logger, report } = setup();

			await report({ status: 500, data: null }, { action: "load", userMessage: { key: "test:failed" }, display: "banner" });

			expect(logger.error).toHaveBeenCalledWith(expect.objectContaining({ userMessage: "test:failed", message: "test:failed" }));
			expect(show).toHaveBeenCalledWith({ severity: "error", message: { key: "test:failed" }, autoHideMs: 6000 });
		});
	});

	it('keeps the dialog for display "modal"', async () => {
		const { alert, show, report } = setup();

		await report({ status: 400, data: { userMessage: "PIZ existiert" } }, { ...input, display: "modal" });

		expect(alert).toHaveBeenCalledTimes(1);
		expect(show).not.toHaveBeenCalled();
	});
});
