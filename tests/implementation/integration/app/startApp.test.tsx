import type { Reducer } from "@reduxjs/toolkit";
import { act, cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { I18nextProvider } from "react-i18next";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { appVersion } from "../../../../src/app/appVersion";
import { startApp, type StartResult } from "../../../../src/app/startApp";
import { StartedView } from "../../../../src/app/StartedView";
import { coreTestIds, createBanners, definePlugin, initI18n, type PluginCatalogue } from "../../../../src/core";
import { createPluginApi } from "../../../../src/core/api/createPluginApi";
import type { PluginApi } from "../../../../src/core/api/types";
import { returnToKey } from "../../../../src/core/auth/returnTo";
import { createErrors } from "../../../../src/core/errors/createErrors";
import { createLogging } from "../../../../src/core/logging/createLogging";
import { MemorySink } from "../../../../src/core/logging/MemorySink";
import { createModals } from "../../../../src/core/modals/createModals";
import { fakeFetch, type FakeAnswer } from "../../../helpers/fakeBackend";
import { fakeStorage } from "../../../helpers/fakeBrowser";

const url = "https://backend.et.localhost";
const icon = () => null;

function page(name: string) {
	return async () => ({ default: () => <p>{`Seite ${name}`}</p> });
}

/** One plugin with two tabs; the loader is a spy, so a test can tell whether plugin code was loaded. */
function plugins(order: string[], reducer: Reducer, api?: PluginApi, features: string[] = []) {
	const load = vi.fn(async () => {
		order.push("plugin-code");
		return {
		plugin: definePlugin({
			i18n: { de: { "tab.overview": "Übersicht", "tab.details": "Details" }, en: {}, fr: {} },
			reducer,
			api,
			contributions: [
				{ slot: "core.main", name: "overview", title: "tab.overview", icon, page: page("overview") },
				{ slot: "core.main", name: "details", title: "tab.details", icon, page: page("details") },
			],
		}),
		};
	});
	const catalogue: PluginCatalogue = { example: { manifest: { requires: [], features }, load } };
	return { catalogue, load };
}

interface Setup {
	/** Answers of `/isAuthenticated`. */
	check?: Response | Error;
	/** What `/isAuthenticated` answers from the second request on (the connection tests); `check` by default. */
	laterChecks?: Response | Error;
	appConfig?: unknown;
	selection?: unknown;
	stored?: Record<string, string>;
	now?: number;
	/** The compartment of the plugin `example` in the store. */
	reducer?: Reducer;
	/** The API of the plugin `example`. */
	api?: PluginApi;
	/** The features that the manifest of the plugin `example` declares. */
	features?: string[];
	/** What the backend answers to the requests of the plugin APIs, by path. */
	backend?: Record<string, FakeAnswer>;
}

/** Everything for one start, but not yet started: `start` runs `startApp`, which may wait for the backend. */
async function prepare({ check =new Response(null, { status: 200 }), laterChecks = check, appConfig = { api: { url } }, selection = { plugins: { example: { enabled: true } } }, stored, now = 1_000, reducer = (state = { value: 1 }) => state, api, features, backend = {} }: Setup = {}) {
	const order: string[] = [];
	const i18n = await initI18n({ lng: "de" });
	const logging = createLogging();
	const console = new MemorySink("console");
	logging.addSink(console, { level: "debug" });
	const modals = createModals();
	const errors = createErrors({ logging, modals });
	const banners = createBanners();
	const { catalogue, load } = plugins(order, reducer, api, features);
	const backendLogging = { connect: vi.fn() };
	const apiBackend = fakeFetch(backend);
	let checks = 0;
	const fetch = vi.fn<(address: string, init: RequestInit) => Promise<Response>>(async () => {
		order.push("check");
		const answer = ++checks === 1 ? check : laterChecks;
		if (answer instanceof Error) throw answer;
		return answer;
	});
	const versionFetch = vi.fn<(address: string, init: RequestInit) => Promise<Response>>(async () => new Response("2.3.1"));
	const appConfigSource = { load: vi.fn(async () => appConfig) };
	const pluginSelectionSource = {
		load: vi.fn(async () => {
			order.push("plugin-selection");
			return selection;
		}),
	};

	const start = () =>
		startApp({
			backendLogging,
			i18n,
			catalogue,
			coreContributions: [],
			devRoutes: [],
			appConfigSource,
			pluginSelectionSource,
			logging,
			errors,
			banners,
			auth: { fetch },
			connection: { fetch: apiBackend.fetch },
			backendVersion: { fetch: versionFetch },
			returnTo: { storage: fakeStorage(stored), now: () => now },
			router: { initialEntries: ["/"] },
		});
	return { start, i18n, order, fetch, versionFetch, load, backendLogging, appConfigSource, pluginSelectionSource, modals, console, banners, requests: apiBackend.requests };
}

async function setup(options: Setup = {}) {
	const prepared = await prepare(options);
	return { ...prepared, started: await prepared.start() };
}

function shownAlert(modals: ReturnType<typeof createModals>) {
	const pending = modals.getSnapshot();
	if (pending?.kind !== "alert") throw new Error("no alert pending");
	return pending.request;
}

async function show(started: StartResult, i18n: Awaited<ReturnType<typeof initI18n>>) {
	await act(async () => {
		render(
			<I18nextProvider i18n={i18n}>
				<StartedView started={started} />
			</I18nextProvider>,
		);
	});
}

describe("startApp: order", () => {
	afterEach(cleanup);

	it("loads the app config, checks the login, then the plugin selection, then plugin code", async () => {
		const { order, started } = await setup();

		expect(started.kind).toBe("app");
		expect(order).toEqual(["check", "plugin-selection", "plugin-code"]);
	});

	it("checks the login at <api.url>/isAuthenticated with the cookies, once", async () => {
		const { fetch } = await setup();

		expect(fetch).toHaveBeenCalledExactlyOnceWith(`${url}/isAuthenticated`, expect.objectContaining({ credentials: "include" }));
	});
});

describe("startApp: user without a login", () => {
	afterEach(cleanup);

	it.each([401, 407])("shows only the login page after the answer %i: no plugin selection, no plugin code, no router", async (status) => {
		const { started, i18n, order, pluginSelectionSource, load } = await setup({ check: new Response(null, { status }) });

		expect(started.kind).toBe("login");
		expect(started).not.toHaveProperty("router");
		expect(pluginSelectionSource.load).not.toHaveBeenCalled();
		expect(load).not.toHaveBeenCalled();
		expect(order).toEqual(["check"]);

		await show(started, i18n);
		expect(screen.getByTestId(coreTestIds.loginPage)).toBeTruthy();
		expect(screen.queryByTestId(coreTestIds.tabBar)).toBeNull();
	});

	it("does not let the log output send", async () => {
		const { backendLogging } = await setup({ check: new Response(null, { status: 401 }) });

		expect(backendLogging.connect).toHaveBeenCalledOnce();
		const connection = backendLogging.connect.mock.calls[0]![0] as { url: string; canSend: () => boolean };
		expect(connection.url).toBe(url);
		expect(connection.canSend()).toBe(false);
	});
});

describe("startApp: logged-in user", () => {
	afterEach(cleanup);

	it("shows the application with the tabs of the active plugin", async () => {
		const { started, i18n } = await setup();

		await show(started, i18n);

		expect(await screen.findByText("Seite overview")).toBeTruthy();
		expect(screen.getByTestId(coreTestIds.rootLayout)).toBeTruthy();
		expect(screen.getByTestId(coreTestIds.tabBar)).toBeTruthy();
		expect(screen.queryByTestId(coreTestIds.loginPage)).toBeNull();
	});

	it("lets the log output send to the address of the config", async () => {
		const { backendLogging } = await setup();

		const connection = backendLogging.connect.mock.calls[0]![0] as { url: string; canSend: () => boolean };
		expect(connection.url).toBe(url);
		expect(connection.canSend()).toBe(true);
	});

	it("shows the login page when the log output reports 401 or 407 during the work", async () => {
		const { started, i18n, backendLogging } = await setup();
		await show(started, i18n);
		const connection = backendLogging.connect.mock.calls[0]![0] as { canSend: () => boolean; onFailure: (kind: string) => void };

		act(() => connection.onFailure("unauthorized"));

		expect(await screen.findByTestId(coreTestIds.loginPage)).toBeTruthy();
		expect(connection.canSend()).toBe(false);
	});

	it("warns when the log output reports an unreachable backend and the test finds no answer", async () => {
		const { started, i18n, backendLogging, banners, fetch } = await setup({ laterChecks: new TypeError("Failed to fetch") });
		await show(started, i18n);
		const connection = backendLogging.connect.mock.calls[0]![0] as { onFailure: (kind: string) => void };

		act(() => connection.onFailure("unreachable"));

		await vi.waitFor(() => expect(banners.getSnapshot()).toHaveLength(1));
		expect(fetch).toHaveBeenCalledTimes(2);
		expect(banners.getSnapshot()[0]!.request).toMatchObject({ severity: "warning", message: { params: { attempts: 1 } } });
	});
});

describe("startApp: store", () => {
	afterEach(cleanup);

	it("builds the store from the active plugins, after their code was loaded", async () => {
		const { started, order } = await setup();

		if (started.kind !== "app") throw new Error("the application did not start");
		expect(started.store.getState()).toEqual({ example: { value: 1 } });
		expect(order.at(-1)).toBe("plugin-code");
	});

	it("has no compartment for a plugin that is switched off", async () => {
		const { started } = await setup({ selection: { plugins: { example: { enabled: false } } } });

		if (started.kind !== "app") throw new Error("the application did not start");
		expect(started.store.getState()).toEqual({});
	});

	it("builds no store for a user without a login", async () => {
		const { started } = await setup({ check: new Response(null, { status: 401 }) });

		expect(started).not.toHaveProperty("store");
	});

	it("lets a reducer that throws for the initial state fail the start, to be reported as an unhandled error", async () => {
		const reducer = () => {
			throw new Error("broken");
		};

		await expect(setup({ reducer })).rejects.toThrow("broken");
	});
});

describe("startApp: connection of the plugin APIs", () => {
	afterEach(cleanup);

	const api = createPluginApi("example", (build) => ({
		getVersion: build.query<string, void>({ query: () => ({ url: "version", responseHandler: "text" }) }),
	}));

	/** The app is shown and the plugin asks its endpoint, as its page would. */
	async function askVersion(options: Parameters<typeof setup>[0]) {
		const result = await setup({ api, ...options });
		await show(result.started, result.i18n);
		if (result.started.kind !== "app") throw new Error("the application did not start");
		const { store } = result.started;
		let answer: Awaited<ReturnType<ReturnType<typeof api.endpoints.getVersion.initiate>>> | undefined;
		await act(async () => {
			answer = await store.dispatch(api.endpoints.getVersion.initiate());
		});
		return { ...result, answer: answer! };
	}

	it("asks <api.url>/<endpoint> with the cookies", async () => {
		const { answer, requests } = await askVersion({ backend: { "/version": new Response("1.2.3") } });

		expect(answer.data).toBe("1.2.3");
		expect(requests).toHaveLength(1);
		expect(requests[0]!.url).toBe(`${url}/version`);
		expect(requests[0]!.credentials).toBe("include");
	});

	it("keeps the cache of the plugin api in the store under <id>.api", async () => {
		const { started } = await askVersion({ backend: { "/version": new Response("1.2.3") } });

		if (started.kind !== "app") throw new Error("the application did not start");
		expect(Object.keys(started.store.getState()).sort()).toEqual(["example", "example.api"]);
	});

	it.each([401, 407])("shows the login page when a request of a plugin api gets the status %i", async (status) => {
		const { answer, started } = await askVersion({ backend: { "/version": new Response(null, { status }) } });

		expect(answer.error).toMatchObject({ status, kind: "unauthorized" });
		expect(await screen.findByTestId(coreTestIds.loginPage)).toBeTruthy();
		expect(started.kind === "app" && started.auth.getState()).toBe("unauthenticated");
	});

	it.each([
		["the status 500", new Response(null, { status: 500 })],
		["a network error", new TypeError("Failed to fetch")],
	])("warns with a banner when a request of a plugin api fails with %s and the test finds no answer", async (_name, failure) => {
		const { answer, started, modals, banners, fetch } = await askVersion({
			backend: { "/version": failure },
			laterChecks: new TypeError("Failed to fetch"),
		});

		expect(answer.error).toMatchObject({ kind: "unreachable" });
		await vi.waitFor(() => expect(banners.getSnapshot()).toHaveLength(1));
		expect(banners.getSnapshot()[0]!.request).toMatchObject({
			severity: "warning",
			dismissible: false,
			message: { key: "connection.messageMinutes", params: { attempts: 1, count: 5 } },
		});
		expect(fetch).toHaveBeenCalledTimes(2);
		expect(started.kind === "app" && started.auth.getState()).toBe("authenticated");
		expect(screen.queryByTestId(coreTestIds.loginPage)).toBeNull();
		expect(await screen.findByText("Seite overview")).toBeTruthy();
		expect(modals.getSnapshot()).toBeUndefined();
	});

	it("shows no warning when the test finds the backend there (the failed request was a problem of its own)", async () => {
		const { started, banners, fetch } = await askVersion({ backend: { "/version": new Response(null, { status: 500 }) } });

		await vi.waitFor(() => expect(fetch).toHaveBeenCalledTimes(2));
		await act(async () => {});

		expect(banners.getSnapshot()).toEqual([]);
		expect(started.kind === "app" && started.auth.getState()).toBe("authenticated");
	});

	it.each([401, 407])("shows the login page, without a warning, when the test answers %i", async (status) => {
		const { banners } = await askVersion({
			backend: { "/version": new Response(null, { status: 500 }) },
			check: new Response(null, { status: 200 }),
			laterChecks: new Response(null, { status }),
		});

		expect(await screen.findByTestId(coreTestIds.loginPage)).toBeTruthy();
		expect(banners.getSnapshot()).toEqual([]);
	});

	it("leaves the application alone when the backend answers a client error", async () => {
		const { answer, started } = await askVersion({ backend: { "/version": new Response(null, { status: 404 }) } });

		expect(answer.error).toMatchObject({ status: 404 });
		expect(answer.error).not.toHaveProperty("kind");
		expect(started.kind === "app" && started.auth.getState()).toBe("authenticated");
	});
});

describe("startApp: banners", () => {
	afterEach(cleanup);

	const messages = (banners: Awaited<ReturnType<typeof setup>>["banners"]) => banners.getSnapshot().map(({ request }) => request.message);

	it("applies the limit from the section banners of the app config", async () => {
		const { banners } = await setup({ appConfig: { api: { url }, banners: { maxVisible: 2 } } });

		for (const message of ["eins", "zwei", "drei"]) banners.show({ message });

		expect(messages(banners)).toEqual(["eins", "zwei"]);
	});

	it("keeps the default limit of 20 without the section", async () => {
		const { banners } = await setup();

		for (let number = 1; number <= 21; number++) banners.show({ message: `Banner ${number}` });

		expect(banners.getSnapshot()).toHaveLength(20);
	});

	it("keeps the banners as long as the user stays logged in", async () => {
		const { banners } = await setup();

		banners.show({ message: "eins" });

		expect(messages(banners)).toEqual(["eins"]);
	});

	it("closes all banners when the user is logged out during the work, and lets banners shown after that stay", async () => {
		const { banners, backendLogging } = await setup();
		banners.show({ message: "alt" });
		banners.show({ message: "älter" });
		const connection = backendLogging.connect.mock.calls[0]![0] as { onFailure: (kind: string) => void };

		connection.onFailure("unauthorized");
		banners.show({ message: "Sie wurden abgemeldet." });

		expect(messages(banners)).toEqual(["Sie wurden abgemeldet."]);
	});
});

describe("startApp: features in the config", () => {
	afterEach(cleanup);

	const select = (features: Record<string, boolean>) => ({ plugins: { example: { enabled: true, features } } });

	it("shows a banner naming an unknown entry, and writes it to the log", async () => {
		const { banners, console } = await setup({ features: ["table"], selection: select({ tabel: true, table: true }) });

		expect(banners.getSnapshot()).toHaveLength(1);
		expect(banners.getSnapshot()[0]!.request).toMatchObject({
			severity: "warning",
			message: { key: "plugins.featuresUnknown.message", params: { entries: "example: tabel" } },
		});
		expect(console.entries.filter((entry) => entry.action === "resolve-features")).toHaveLength(1);
	});

	it("writes a declared feature that is not entered only to the log, without a banner", async () => {
		const { banners, console } = await setup({ features: ["table"], selection: select({}) });

		expect(banners.getSnapshot()).toEqual([]);
		expect(console.entries.filter((entry) => entry.action === "resolve-features")).toMatchObject([{ level: "warn" }]);
	});

	it("shows no banner when the config fits the manifest", async () => {
		const { banners, console } = await setup({ features: ["table"], selection: select({ table: true }) });

		expect(banners.getSnapshot()).toEqual([]);
		expect(console.entries.filter((entry) => entry.action === "resolve-features")).toEqual([]);
	});

	it("closes the banner when the user is logged out", async () => {
		const { banners, backendLogging } = await setup({ features: [], selection: select({ tabel: true }) });
		expect(banners.getSnapshot()).toHaveLength(1);
		const connection = backendLogging.connect.mock.calls[0]![0] as { onFailure: (kind: string) => void };

		connection.onFailure("unauthorized");

		expect(banners.getSnapshot()).toEqual([]);
	});
});

describe("startApp: the backend does not answer at the start", () => {
	beforeEach(() => {
		vi.useFakeTimers();
	});

	afterEach(() => {
		vi.useRealTimers();
		cleanup();
	});

	it.each([
		["a network error", new TypeError("Failed to fetch")],
		["the status 500", new Response(null, { status: 500 })],
		["the status 404", new Response(null, { status: 404 })],
	])("shows the warning instead of a dialog after %s, and starts by itself once the backend answers", async (_name, failure) => {
		const { start, banners, modals, fetch, load, pluginSelectionSource, console } = await prepare({ check: failure, laterChecks: new Response(null, { status: 200 }) });

		const starting = start();
		await vi.advanceTimersByTimeAsync(0);

		expect(banners.getSnapshot()).toHaveLength(1);
		expect(banners.getSnapshot()[0]!.request).toMatchObject({
			severity: "warning",
			dismissible: false,
			message: { key: "connection.startMessage", params: { attempts: 1 } },
		});
		expect(modals.getSnapshot()).toBeUndefined();
		expect(pluginSelectionSource.load).not.toHaveBeenCalled();
		expect(load).not.toHaveBeenCalled();

		await vi.advanceTimersByTimeAsync(5_000);
		const started = await starting;

		expect(started.kind).toBe("app");
		expect(fetch).toHaveBeenCalledTimes(2);
		expect(banners.getSnapshot()).toEqual([]);
		expect(console.entries.find((entry) => entry.action === "check-login")).toBeUndefined();
	});

	it("tests at the interval of api.connection.retryIntervalSeconds, counts the failed tests, and never gives up", async () => {
		const { start, banners, fetch } = await prepare({
			check: new TypeError("Failed to fetch"),
			appConfig: { api: { url, connection: { retryIntervalSeconds: 2 } } },
		});
		const done = vi.fn();

		void start().then(done);
		await vi.advanceTimersByTimeAsync(10_000);

		expect(fetch).toHaveBeenCalledTimes(6);
		expect(banners.getSnapshot()[0]!.request).toMatchObject({ message: { params: { attempts: 6 } } });
		await vi.advanceTimersByTimeAsync(3_600_000);
		expect(done).not.toHaveBeenCalled();
		expect(banners.getSnapshot()).toHaveLength(1);
	});

	it.each([401, 407])("shows the login page when the backend answers %i after some failed tests, and removes the warning", async (status) => {
		const { start, banners } = await prepare({ check: new TypeError("Failed to fetch"), laterChecks: new Response(null, { status }) });

		const starting = start();
		await vi.advanceTimersByTimeAsync(5_000);
		const started = await starting;

		expect(started.kind).toBe("login");
		expect(banners.getSnapshot()).toEqual([]);
	});

	it("does not log out while waiting, however long it takes", async () => {
		const { start, backendLogging } = await prepare({ check: new TypeError("Failed to fetch"), appConfig: { api: { url, connection: { logoutAfterSeconds: 10 } } } });

		void start();
		await vi.advanceTimersByTimeAsync(600_000);

		const connection = backendLogging.connect.mock.calls[0]![0] as { canSend: () => boolean };
		expect(connection.canSend()).toBe(false);
		expect(screen.queryByTestId(coreTestIds.loginPage)).toBeNull();
	});
});

describe("startApp: failures", () => {
	afterEach(cleanup);

	it("stops with the hint 'misconfigured' for an app config without api, and asks nothing of the backend", async () => {
		const { started, modals, fetch } = await setup({ appConfig: { logging: {} } });

		expect(started.kind).toBe("stopped");
		expect(shownAlert(modals).message).toEqual({ key: "config.invalid" });
		expect(fetch).not.toHaveBeenCalled();
	});

	it("stops with the hint 'misconfigured' for a plugin selection that is invalid, after the login was checked, and loads no plugin", async () => {
		const { started, modals, console, load } = await setup({ selection: { plugins: { example: {} } } });

		expect(started.kind).toBe("stopped");
		expect(shownAlert(modals).message).toEqual({ key: "config.invalid" });
		expect(console.entries.find((entry) => entry.action === "load-plugin-selection")).toBeDefined();
		expect(load).not.toHaveBeenCalled();
	});

	it("stops with the hint 'misconfigured' for a plugin selection that names an unknown plugin", async () => {
		const { started, modals, console } = await setup({ selection: { plugins: { unknown: { enabled: true } } } });

		expect(started.kind).toBe("stopped");
		expect(shownAlert(modals).message).toEqual({ key: "config.invalid" });
		expect(console.entries.find((entry) => entry.action === "activate-plugins")).toBeDefined();
	});
});

describe("startApp: return to the address from before the login", () => {
	afterEach(cleanup);

	const entry = (path: string, at = 1_000) => ({ [returnToKey]: JSON.stringify({ path, savedAt: at }) });

	it("opens the remembered view instead of the start view", async () => {
		const { started, i18n } = await setup({ stored: entry("/example/details?tab=lab") });

		await show(started, i18n);

		expect(await screen.findByText("Seite details")).toBeTruthy();
		expect(started.kind === "app" && started.router.state.location.search).toBe("?tab=lab");
	});

	it("uses the start view when the remembered address is older than api.returnToMaxAgeMinutes", async () => {
		const { started, i18n, console } = await setup({
			appConfig: { api: { url, returnToMaxAgeMinutes: 2 } },
			stored: entry("/example/details"),
			now: 1_000 + 3 * 60_000,
		});

		await show(started, i18n);

		expect(await screen.findByText("Seite overview")).toBeTruthy();
		expect(console.entries.find((e) => e.action === "return-to")).toMatchObject({ level: "info", data: { reason: "expired" } });
	});

	it.each([
		["a foreign host", "//evil.example/example/details"],
		["an absolute address", "https://evil.example/example/details"],
		["a view that does not exist", "/example/gone"],
		["a plugin that does not exist", "/other/view"],
	])("uses the start view for %s", async (_name, path) => {
		const { started, i18n } = await setup({ stored: entry(path) });

		await show(started, i18n);

		expect(await screen.findByText("Seite overview")).toBeTruthy();
	});
});

describe("startApp: app menu", () => {
	afterEach(cleanup);

	function openMenu() {
		fireEvent.click(screen.getByTestId(coreTestIds.appMenuButton));
	}

	function menuItems() {
		return [...screen.getByTestId(coreTestIds.appMenu).querySelectorAll('[data-testid^="core.menu-item."]')].map((item) => item.getAttribute("data-testid"));
	}

	it("offers the login and both versions to a user without a login, the backend version from <api.url>/version", async () => {
		const { started, i18n, versionFetch } = await setup({ check: new Response(null, { status: 401 }) });
		await show(started, i18n);

		openMenu();

		expect(menuItems()).toEqual([coreTestIds.menuItem("core", "login")]);
		await waitFor(() => expect(screen.getByTestId(coreTestIds.menuVersion).textContent).toBe(`Version ${appVersion} / Backend 2.3.1`));
		expect(versionFetch).toHaveBeenCalledExactlyOnceWith(`${url}/version`, expect.objectContaining({ credentials: "include" }));
	});

	it("offers the logout and Superset to a logged-in user when the app config has the address", async () => {
		const { started, i18n } = await setup({ appConfig: { api: { url }, links: { superset: "https://superset.example.org" } } });
		await show(started, i18n);
		await screen.findByText("Seite overview");

		openMenu();

		expect(menuItems()).toEqual([coreTestIds.menuItem("core", "logout"), coreTestIds.menuItem("core", "superset")]);
		await waitFor(() => expect(screen.getByTestId(coreTestIds.menuVersion).textContent).toBe(`Version ${appVersion} / Backend 2.3.1`));
	});

	it("offers only the logout to a logged-in user without the address of Superset", async () => {
		const { started, i18n } = await setup();
		await show(started, i18n);
		await screen.findByText("Seite overview");

		openMenu();

		expect(menuItems()).toEqual([coreTestIds.menuItem("core", "logout")]);
	});

	it("offers the logout when the start stopped after the login (invalid plugin selection)", async () => {
		const { started, i18n } = await setup({ selection: { plugins: { example: {} } } });
		await show(started, i18n);

		openMenu();

		expect(started.kind).toBe("stopped");
		expect(menuItems()).toEqual([coreTestIds.menuItem("core", "logout")]);
		await waitFor(() => expect(screen.getByTestId(coreTestIds.menuVersion).textContent).toBe(`Version ${appVersion} / Backend 2.3.1`));
	});

	it("shows only the frontend version when the app config could not be loaded, and asks nothing of the backend", async () => {
		const { started, i18n, versionFetch } = await setup({ appConfig: { logging: {} } });
		await show(started, i18n);

		openMenu();

		expect(menuItems()).toEqual([]);
		expect(screen.getByTestId(coreTestIds.menuVersion).textContent).toBe(`Version ${appVersion} / Backend unbekannt`);
		expect(versionFetch).not.toHaveBeenCalled();
	});
});
