import { act, cleanup, fireEvent, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { coreTestIds } from "../../../../../src/core";
import { loadAppConfig } from "../../../../../src/core/config/loadAppConfig";
import { createErrors } from "../../../../../src/core/errors/createErrors";
import { createLogging } from "../../../../../src/core/logging/createLogging";
import { MemorySink } from "../../../../../src/core/logging/MemorySink";
import { renderHost } from "../../../../helpers/renderHost";

/** The start as `main.tsx` does it: the file `/config.json` is requested, checked, and a failure is shown as a dialog. */
async function start(response: Response | Error, lng = "de") {
	vi.stubGlobal(
		"fetch",
		vi.fn(async () => {
			if (response instanceof Error) throw response;
			return response;
		}),
	);
	const { modals } = await renderHost(lng);
	const logging = createLogging();
	const sink = new MemorySink("console");
	logging.addSink(sink, { level: "debug" });
	const config = await act(async () => loadAppConfig({ logging, errors: createErrors({ logging, modals }) }));
	return { config, sink };
}

describe("start with the file config.json", () => {
	afterEach(() => {
		cleanup();
		vi.unstubAllGlobals();
	});

	it("loads a valid file and shows no dialog", async () => {
		const valid = { api: { url: "https://backend.et.localhost" } };
		const { config } = await start(new Response(JSON.stringify(valid), { status: 200 }));

		expect(config).toEqual(valid);
		expect(screen.queryByTestId(coreTestIds.modal)).toBeNull();
	});

	it("shows the plain text, and code and reason in the details, for a file that does not match the schema", async () => {
		const { config, sink } = await start(new Response(JSON.stringify({ api: {} }), { status: 200 }));

		expect(config).toBeUndefined();
		expect(screen.getByTestId(coreTestIds.modalMessage).textContent).toBe(
			"Die Anwendung ist falsch konfiguriert. Bitte wenden Sie sich an den Support.",
		);
		fireEvent.click(screen.getByTestId(coreTestIds.modalDetailsToggle));
		const details = screen.getByTestId(coreTestIds.modalDetails).textContent ?? "";
		expect(details).toContain("config-invalid");
		expect(details).toContain("/api: must have required property 'url'");
		expect(details).toContain(sink.entries[0]?.id);
		expect(details).toContain(sink.entries[0]?.sessionId);
	});

	it("shows the dialog for a file that is missing", async () => {
		const { config, sink } = await start(new Response("not found", { status: 404 }));

		expect(config).toBeUndefined();
		expect(screen.getByTestId(coreTestIds.modal)).toBeTruthy();
		fireEvent.click(screen.getByTestId(coreTestIds.modalDetailsToggle));
		expect(screen.getByTestId(coreTestIds.modalDetails).textContent).toContain("config-unreachable");
		expect(sink.entries).toHaveLength(1);
	});

	it("shows the dialog for an empty file", async () => {
		const { config } = await start(new Response("", { status: 200 }));

		expect(config).toBeUndefined();
		fireEvent.click(screen.getByTestId(coreTestIds.modalDetailsToggle));
		expect(screen.getByTestId(coreTestIds.modalDetails).textContent).toContain("config-not-json");
	});

	it("shows the text in the language of the interface", async () => {
		await start(new Response("{}", { status: 200 }), "en");

		expect(screen.getByTestId(coreTestIds.modalMessage).textContent).toBe(
			"The application is misconfigured. Please contact support.",
		);
	});
});
