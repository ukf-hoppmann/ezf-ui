import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { I18nextProvider } from "react-i18next";
import { afterEach, describe, expect, it, vi } from "vitest";
import { initI18n } from "../../../../../src/core";
import { LoadingState } from "../../../../../src/shared";

afterEach(cleanup);

async function renderWith(lng: string, ui: React.ReactElement) {
	const i18n = await initI18n({ lng });
	render(<I18nextProvider i18n={i18n}>{ui}</I18nextProvider>);
}

describe("LoadingState", () => {
	it.each([
		["de", "Wird geladen …"],
		["en", "Loading …"],
		["fr", "Chargement …"],
	])("shows spinner and the standard text in %s while loading", async (lng, text) => {
		await renderWith(lng, <LoadingState state="loading" testId="t.loading" />);

		expect(screen.getByTestId("t.loading").textContent).toBe(text);
		expect(screen.getByRole("progressbar", { name: text })).toBeTruthy();
	});

	it("shows an own loading text instead of the standard one", async () => {
		await renderWith("de", <LoadingState state="loading" text="Patient wird geladen …" testId="t.loading" />);

		expect(screen.getByTestId("t.loading").textContent).toBe("Patient wird geladen …");
		expect(screen.getByRole("progressbar", { name: "Patient wird geladen …" })).toBeTruthy();
	});

	it.each([
		["de", "Erneut versuchen"],
		["en", "Try again"],
		["fr", "Réessayer"],
	])("shows only a retry button in %s after a failure, and no error text", async (lng, text) => {
		const onRetry = vi.fn();
		await renderWith(lng, <LoadingState state="failed" onRetry={onRetry} testId="t.failed" retryTestId="t.retry" />);

		expect(screen.getByTestId("t.failed").textContent).toBe(text);
		expect(screen.queryByRole("progressbar")).toBeNull();
		fireEvent.click(screen.getByTestId("t.retry"));
		expect(onRetry).toHaveBeenCalledTimes(1);
	});

	it("shows an own retry text", async () => {
		await renderWith("de", <LoadingState state="failed" onRetry={() => undefined} retryText="Nochmal laden" testId="t.failed" retryTestId="t.retry" />);

		expect(screen.getByTestId("t.retry").textContent).toBe("Nochmal laden");
	});
});
