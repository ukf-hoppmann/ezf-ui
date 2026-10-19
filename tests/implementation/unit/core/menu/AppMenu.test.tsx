import { ThemeProvider } from "@mui/material";
import { act, cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import type { ReactNode } from "react";
import { I18nextProvider } from "react-i18next";
import { afterEach, describe, expect, it, vi } from "vitest";
import { AppMenu, coreTestIds, initI18n, MenuInfoProvider, theme, type BackendVersion, type MenuEntry, type MenuInfo } from "../../../../../src/core";

function entry(name: string, title: string, onSelect = vi.fn()): MenuEntry {
	return { owner: "core", name, title, onSelect };
}

async function renderMenu(entries: readonly MenuEntry[], info?: MenuInfo, lng = "de") {
	const i18n = await initI18n({ lng });
	const withInfo = (children: ReactNode) => (info ? <MenuInfoProvider info={info}>{children}</MenuInfoProvider> : children);
	render(
		<I18nextProvider i18n={i18n}>
			<ThemeProvider theme={theme}>{withInfo(<AppMenu entries={entries} />)}</ThemeProvider>
		</I18nextProvider>,
	);
}

function open() {
	fireEvent.click(screen.getByTestId(coreTestIds.appMenuButton));
}

function backend(...answers: (string | undefined)[]): BackendVersion & { get: ReturnType<typeof vi.fn> } {
	return { get: vi.fn(async () => answers.shift()) };
}

describe("AppMenu", () => {
	afterEach(cleanup);

	it("is a button labelled for screen readers that shows the logo", async () => {
		await renderMenu([]);

		const button = screen.getByTestId(coreTestIds.appMenuButton);
		expect(button.getAttribute("aria-label")).toBe("Menü öffnen");
		expect(screen.getByRole("img", { name: "ET" })).toBeTruthy();
		expect(screen.queryByTestId(coreTestIds.appMenu)).toBeNull();
	});

	it("opens the menu with the entries in their order and their translated titles", async () => {
		await renderMenu([entry("login", "auth.login"), entry("logout", "auth.logout")]);

		open();

		const menu = screen.getByTestId(coreTestIds.appMenu);
		const login = screen.getByTestId(coreTestIds.menuItem("core", "login"));
		const logout = screen.getByTestId(coreTestIds.menuItem("core", "logout"));
		expect(menu.contains(login) && menu.contains(logout)).toBe(true);
		expect(login.textContent).toBe("Anmelden");
		expect(logout.textContent).toBe("Abmelden");
		expect(login.compareDocumentPosition(logout) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
	});

	it("runs the action of an entry and closes the menu", async () => {
		const onSelect = vi.fn();
		await renderMenu([entry("logout", "auth.logout", onSelect)]);
		open();

		fireEvent.click(screen.getByTestId(coreTestIds.menuItem("core", "logout")));

		expect(onSelect).toHaveBeenCalledOnce();
		await waitFor(() => expect(screen.queryByTestId(coreTestIds.menuItem("core", "logout"))).toBeNull());
	});

	it("shows the versions of frontend and backend below the entries", async () => {
		await renderMenu([entry("logout", "auth.logout")], { frontendVersion: "1.6.40", backendVersion: backend("2.3.1"), links: {} });

		open();

		const version = screen.getByTestId(coreTestIds.menuVersion);
		await waitFor(() => expect(version.textContent).toBe("Version 1.6.40 / Backend 2.3.1"));
		expect(screen.getByTestId(coreTestIds.menuItem("core", "logout")).compareDocumentPosition(version) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
	});

	it("shows both versions as unknown without menu infos", async () => {
		await renderMenu([]);

		open();

		expect(screen.getByTestId(coreTestIds.menuVersion).textContent).toBe("Version unbekannt / Backend unbekannt");
	});

	it("shows the backend version as unknown when it cannot be asked", async () => {
		await renderMenu([], { frontendVersion: "1.6.40", backendVersion: backend(undefined), links: {} });

		open();

		await waitFor(() => expect(screen.getByTestId(coreTestIds.menuVersion).textContent).toBe("Version 1.6.40 / Backend unbekannt"));
	});

	it("shows an ellipsis while the backend version is asked", async () => {
		let answer!: (version: string) => void;
		const pending: BackendVersion = { get: () => new Promise((resolve) => (answer = resolve)) };
		await renderMenu([], { frontendVersion: "1.6.40", backendVersion: pending, links: {} });

		open();

		expect(screen.getByTestId(coreTestIds.menuVersion).textContent).toBe("Version 1.6.40 / Backend …");
		await act(async () => answer("2.3.1"));
		expect(screen.getByTestId(coreTestIds.menuVersion).textContent).toBe("Version 1.6.40 / Backend 2.3.1");
	});

	it("asks for the backend version again each time the menu opens", async () => {
		const version = backend(undefined, "2.3.1");
		await renderMenu([entry("logout", "auth.logout")], { frontendVersion: "1.6.40", backendVersion: version, links: {} });

		open();
		await waitFor(() => expect(screen.getByTestId(coreTestIds.menuVersion).textContent).toContain("unbekannt"));
		fireEvent.click(screen.getByTestId(coreTestIds.menuItem("core", "logout")));
		await waitFor(() => expect(screen.queryByTestId(coreTestIds.appMenu)).toBeNull());
		open();

		await waitFor(() => expect(screen.getByTestId(coreTestIds.menuVersion).textContent).toBe("Version 1.6.40 / Backend 2.3.1"));
		expect(version.get).toHaveBeenCalledTimes(2);
	});
});
