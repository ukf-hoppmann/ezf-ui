import { act } from "react";
import { createRoot, type Root } from "react-dom/client";
import { I18nextProvider } from "react-i18next";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { coreTestIds, initI18n } from "../../../../../src/core";
import { createErrors } from "../../../../../src/core/errors/createErrors";
import { createUnhandledErrors } from "../../../../../src/core/errors/createUnhandledErrors";
import { ErrorBoundary } from "../../../../../src/core/errors/ErrorBoundary";
import { installGlobalErrorHandlers } from "../../../../../src/core/errors/installGlobalErrorHandlers";
import { createRootErrorHandlers } from "../../../../../src/core/errors/rootErrorHandlers";
import { createLogging } from "../../../../../src/core/logging/createLogging";
import { MemorySink } from "../../../../../src/core/logging/MemorySink";
import { createModals } from "../../../../../src/core/modals/createModals";

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

function Broken(): never {
	throw new Error("Render-Fehler");
}

function Fine() {
	return <p data-testid="fine">gesund</p>;
}

function ClickBreaks() {
	return (
		<button
			data-testid="breaks"
			onClick={() => {
				throw new Error("Handler-Fehler");
			}}
		>
			klick
		</button>
	);
}

/**
 * Starts an app with the error handling of the core. `withAct: false` renders
 * outside of `act`, which would otherwise throw an uncaught render error
 * again in the test; the result is awaited by the test itself.
 */
async function startApp(
	render: (root: Root, i18n: Awaited<ReturnType<typeof initI18n>>) => void,
	{ withAct = true }: { withAct?: boolean } = {},
) {
	const logging = createLogging();
	const sink = new MemorySink("memory");
	logging.addSink(sink, { level: "debug" });
	const modals = createModals();
	const unhandled = createUnhandledErrors({ errors: createErrors({ logging, modals }), logging });
	const container = document.createElement("div");
	document.body.append(container);
	const i18n = await initI18n({ lng: "de" });
	const removeGlobal = installGlobalErrorHandlers(unhandled);
	const root = createRoot(container, createRootErrorHandlers({ unhandled, i18n, container }));
	if (withAct) {
		await act(async () => render(root, i18n));
	} else {
		(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = false;
		render(root, i18n);
	}
	return {
		sink,
		modals,
		container,
		stop: () => {
			removeGlobal();
			act(() => root.unmount());
		},
	};
}

describe("unhandled errors, from the error to log and user", () => {
	beforeEach(() => {
		document.body.innerHTML = "";
		(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;
		// React and jsdom print every error they report; the tests look at the log instead.
		vi.spyOn(console, "error").mockImplementation(() => undefined);
	});

	afterEach(() => {
		vi.restoreAllMocks();
	});

	it("reports a render error in a plugin area once, with the origin of the plugin, and keeps the rest running", async () => {
		const app = await startApp((root, i18n) =>
			root.render(
				<I18nextProvider i18n={i18n}>
					<ErrorBoundary origin="core" variant="app">
						<ErrorBoundary origin="variant-filter">
							<Broken />
						</ErrorBoundary>
						<Fine />
					</ErrorBoundary>
				</I18nextProvider>,
			),
		);

		expect(app.sink.entries).toHaveLength(1);
		expect(app.sink.entries[0]).toMatchObject({ origin: "variant-filter", action: "render" });
		expect(app.modals.getSnapshot()?.kind).toBe("alert");
		expect(app.container.querySelectorAll(`[data-testid="${coreTestIds.errorFallback}"]`)).toHaveLength(1);
		expect(app.container.querySelector('[data-testid="fine"]')).not.toBeNull();
		app.stop();
	});

	it("reports an error in an event handler once", async () => {
		const app = await startApp((root) =>
			root.render(
				<ErrorBoundary origin="core" variant="app">
					<ClickBreaks />
				</ErrorBoundary>,
			),
		);

		await act(async () => {
			app.container.querySelector<HTMLButtonElement>('[data-testid="breaks"]')?.click();
		});

		expect(app.sink.entries).toHaveLength(1);
		expect(app.sink.entries[0]).toMatchObject({ origin: "core", action: "unhandled-error" });
		expect((app.sink.entries[0]?.error as Error).message).toBe("Handler-Fehler");
		expect(app.modals.getSnapshot()?.kind).toBe("alert");
		app.stop();
	});

	it("reports a rejected promise once", async () => {
		const app = await startApp((root) => root.render(<Fine />));
		const event = new Event("unhandledrejection");
		Object.assign(event, { reason: new Error("abgelehnt") });

		window.dispatchEvent(event);

		expect(app.sink.entries).toHaveLength(1);
		expect(app.sink.entries[0]).toMatchObject({ origin: "core", action: "unhandled-rejection" });
		expect(app.modals.getSnapshot()?.kind).toBe("alert");
		app.stop();
	});

	it("shows the crash message when the topmost area fails and no boundary can catch it", async () => {
		const app = await startApp((root) => root.render(<Broken />), { withAct: false });
		await vi.waitFor(() => expect(app.sink.entries).toHaveLength(1));

		expect(app.sink.entries).toHaveLength(1);
		expect(app.sink.entries[0]).toMatchObject({ origin: "core", action: "render-uncaught" });
		expect(app.modals.getSnapshot()).toBeUndefined();
		expect(app.container.querySelector(`[data-testid="${coreTestIds.crashMessage}"]`)?.textContent).toContain(
			app.sink.entries[0]?.id,
		);
		app.stop();
	});
});
