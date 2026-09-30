/**
 * Prüft, was der Nutzer sieht und was ins Log geht, wenn ein Fehler mit
 * `reportError` gemeldet wird: Titel, Meldung, technische Details im Dialog
 * und derselbe Eintrag im Log (Fehler-ID, Sitzungs-ID). Der Stacktrace
 * erscheint im Dialog nur, wenn die Konsole auf `debug` steht.
 *
 * Parameter (Umgebungsvariablen, alle optional):
 *   SEVERITY       error | warning            (Standard: error)
 *   MESSAGE        Text für den Nutzer        (Standard: "Der Server ist nicht erreichbar.")
 *   CONSOLE_LEVEL  debug | info | warn | error (Standard: warn)
 *
 * Beispiel:
 *   SEVERITY=warning CONSOLE_LEVEL=debug npm run test:functional -- error_shown_to_user
 */
import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { I18nextProvider } from "react-i18next";
import { afterEach, describe, expect, it } from "vitest";
import { coreTestIds, createErrors, createLogging, createModals, initI18n, MemorySink, ModalHost } from "../../../src/core";
import type { LogLevel } from "../../../src/core";
import { translateText } from "../../../src/core/modals/text";

const severity = process.env.SEVERITY === "warning" ? "warning" : "error";
const message = process.env.MESSAGE ?? "Der Server ist nicht erreichbar.";
const consoleLevel = (["debug", "info", "warn", "error"].includes(process.env.CONSOLE_LEVEL ?? "")
	? process.env.CONSOLE_LEVEL
	: "warn") as LogLevel;

afterEach(cleanup);

describe("Fehler wird dem Nutzer gezeigt und geloggt", () => {
	it("zeigt Titel, Meldung und Details im Dialog und schreibt denselben Eintrag ins Log", async () => {
		// Aufbau wie in der App, aber mit eigenen Objekten, damit nichts in die Konsole schreibt.
		const logging = createLogging();
		const log = new MemorySink("console");
		logging.addSink(log, { level: consoleLevel });
		const modals = createModals();
		const reportError = createErrors({ logging, modals }).forOrigin("core");
		const i18n = await initI18n({ lng: "de" });
		render(
			<I18nextProvider i18n={i18n}>
				<ModalHost modals={modals} />
			</I18nextProvider>,
		);

		act(() => {
			void reportError({
				element: "core.save-button",
				action: "click",
				userMessage: message,
				message: "POST childForm failed",
				error: new TypeError("Failed to fetch"),
				severity,
			});
		});
		fireEvent.click(screen.getByTestId(coreTestIds.modalDetailsToggle));

		const title = screen.getByTestId(coreTestIds.modalTitle).textContent;
		const shownMessage = screen.getByTestId(coreTestIds.modalMessage).textContent;
		const shownDetails = screen.getByTestId(coreTestIds.modalDetails).textContent ?? "";
		const pending = modals.getSnapshot();
		if (pending?.kind !== "alert") throw new Error("Es wurde kein Hinweis angezeigt");
		const rows = (pending.request.details ?? []).map((row) => ({
			label: translateText(i18n.t, row.label),
			value: row.value,
		}));
		const [entry] = log.entries;

		console.log(
			[
				"",
				`EINGABE    Schweregrad=${severity}, Konsolen-Level=${consoleLevel}`,
				`           Meldung für den Nutzer: "${message}"`,
				"",
				"DIALOG     Titel:   " + title,
				"           Meldung: " + shownMessage,
				"           Details:",
				// Der Stacktrace wird hier auf die ersten Zeilen gekürzt; im Dialog steht er ganz.
				...rows.map((row) => `             ${row.label}: ${row.value.split("\n").slice(0, 3).join("\n               ")}`),
				"",
				entry
					? `LOG        ${entry.level.toUpperCase()} ${entry.origin} | ${entry.element} | ${entry.action} | ${entry.message}  (Fehler-ID ${entry.id})`
					: `LOG        kein Eintrag (Konsolen-Level ${consoleLevel} erreicht ${severity === "warning" ? "warn" : "error"} nicht)`,
				"",
			].join("\n"),
		);

		// Dialog: Titel je Schweregrad, Meldung unverändert.
		expect(title).toBe(severity === "warning" ? "Warnung" : "Fehler");
		expect(shownMessage).toBe(message);

		// Details: Zeitpunkt, Fehler-ID, Sitzungs-ID und Fehler stehen im Dialog.
		const detail = (label: string) => rows.find((row) => row.label === label)?.value;
		expect(detail("Zeitpunkt")).toMatch(/^\d{4}-\d{2}-\d{2} \d{2}:\d{2}:\d{2}$/);
		expect(detail("Fehler")).toBe("TypeError: Failed to fetch");
		for (const row of rows) expect(shownDetails).toContain(row.value.split("\n")[0]);

		// Stacktrace nur bei Konsolen-Level debug.
		expect(detail("Stacktrace") !== undefined).toBe(consoleLevel === "debug");

		// Log: genau ein Eintrag mit denselben IDs wie im Dialog, falls die Konsole ihn erreicht.
		const logLevel: LogLevel = severity === "warning" ? "warn" : "error";
		const reached = ["debug", "info", "warn", "error"].indexOf(logLevel) >= ["debug", "info", "warn", "error"].indexOf(consoleLevel);
		expect(log.entries).toHaveLength(reached ? 1 : 0);
		if (entry) {
			expect(entry.id).toBe(detail("Fehler-ID"));
			expect(entry.sessionId).toBe(detail("Sitzungs-ID"));
			expect(entry.level).toBe(logLevel);
		}
	});
});
