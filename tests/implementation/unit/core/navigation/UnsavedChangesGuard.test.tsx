import { ThemeProvider } from "@mui/material";
import { act, cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { I18nextProvider } from "react-i18next";
import { createMemoryRouter, Outlet, RouterProvider } from "react-router";
import { afterEach, describe, expect, it } from "vitest";
import { coreTestIds, createModals, createUnsavedChanges, initI18n, ModalHost, theme } from "../../../../../src/core";
import { UnsavedChangesGuard } from "../../../../../src/core/navigation/UnsavedChangesGuard";

async function renderGuard(path = "/a") {
	const i18n = await initI18n({ lng: "en" });
	const modals = createModals();
	const registry = createUnsavedChanges();
	const router = createMemoryRouter(
		[
			{
				path: "/",
				element: (
					<>
						<UnsavedChangesGuard registry={registry} modals={modals} />
						<Outlet />
					</>
				),
				children: [
					{ path: "a", element: <p>Seite A</p> },
					{ path: "b", element: <p>Seite B</p> },
				],
			},
		],
		{ initialEntries: [path] },
	);
	render(
		<I18nextProvider i18n={i18n}>
			<ThemeProvider theme={theme}>
				<ModalHost modals={modals} />
				<RouterProvider router={router} />
			</ThemeProvider>
		</I18nextProvider>,
	);
	await screen.findByText("Seite A");
	const go = (to: string) => act(() => void router.navigate(to));
	const address = () => router.state.location.pathname + router.state.location.search;
	return { registry, router, go, address };
}

describe("UnsavedChangesGuard", () => {
	afterEach(cleanup);

	it("lets a change of path through when nothing is reported", async () => {
		const { go, address } = await renderGuard();

		await go("/b");

		await screen.findByText("Seite B");
		expect(address()).toBe("/b");
		expect(screen.queryByTestId(coreTestIds.modal)).toBeNull();
	});

	it("holds a change of path and asks; declining leaves address and page as they are", async () => {
		const { registry, go, address } = await renderGuard();
		registry.report({});

		await go("/b");

		const message = await screen.findByTestId(coreTestIds.modalMessage);
		expect(message.textContent).toContain("unsaved changes");
		expect(address()).toBe("/a");

		fireEvent.click(screen.getByTestId(coreTestIds.modalCancel));

		await waitFor(() => expect(screen.queryByTestId(coreTestIds.modal)).toBeNull());
		expect(address()).toBe("/a");
		expect(screen.getByText("Seite A")).toBeTruthy();
		expect(registry.hasChanges()).toBe(true);
	});

	it("goes on after the user confirms", async () => {
		const { registry, go, address } = await renderGuard();
		registry.report({});

		await go("/b");
		fireEvent.click(await screen.findByTestId(coreTestIds.modalConfirm));

		await screen.findByText("Seite B");
		expect(address()).toBe("/b");
	});

	it("asks again for a later attempt after declining", async () => {
		const { registry, go } = await renderGuard();
		registry.report({});

		await go("/b");
		fireEvent.click(await screen.findByTestId(coreTestIds.modalCancel));
		await waitFor(() => expect(screen.queryByTestId(coreTestIds.modal)).toBeNull());

		await go("/b");
		expect(await screen.findByTestId(coreTestIds.modal)).toBeTruthy();
	});

	it("does not ask when a report was withdrawn", async () => {
		const { registry, go } = await renderGuard();
		registry.report({})();

		await go("/b");

		await screen.findByText("Seite B");
		expect(screen.queryByTestId(coreTestIds.modal)).toBeNull();
	});

	it("leaves a change of the query alone: that belongs to the page", async () => {
		const { registry, go, address } = await renderGuard();
		registry.report({});

		await go("/a?edit=1");

		await waitFor(() => expect(address()).toBe("/a?edit=1"));
		expect(screen.queryByTestId(coreTestIds.modal)).toBeNull();
	});

	describe("reports with scope query", () => {
		it("holds a change that only touches the query; declining leaves the address as it is", async () => {
			const { registry, go, address } = await renderGuard("/a?piz=1");
			registry.report({ scope: "query" });

			await go("/a?piz=2");

			expect(await screen.findByTestId(coreTestIds.modal)).toBeTruthy();
			expect(address()).toBe("/a?piz=1");

			fireEvent.click(screen.getByTestId(coreTestIds.modalCancel));

			await waitFor(() => expect(screen.queryByTestId(coreTestIds.modal)).toBeNull());
			expect(address()).toBe("/a?piz=1");
		});

		it("goes on after the user confirms", async () => {
			const { registry, go, address } = await renderGuard("/a?piz=1");
			registry.report({ scope: "query" });

			await go("/a?piz=2");
			fireEvent.click(await screen.findByTestId(coreTestIds.modalConfirm));

			await waitFor(() => expect(address()).toBe("/a?piz=2"));
		});

		it("holds the back button within the page", async () => {
			const { registry, router, go, address } = await renderGuard("/a");
			await go("/a?edit=1");
			await waitFor(() => expect(address()).toBe("/a?edit=1"));
			registry.report({ scope: "query" });

			await act(() => void router.navigate(-1));

			expect(await screen.findByTestId(coreTestIds.modal)).toBeTruthy();
			expect(address()).toBe("/a?edit=1");

			fireEvent.click(screen.getByTestId(coreTestIds.modalConfirm));

			await waitFor(() => expect(address()).toBe("/a"));
		});

		it("still holds a change of path", async () => {
			const { registry, go } = await renderGuard();
			registry.report({ scope: "query" });

			await go("/b");

			expect(await screen.findByTestId(coreTestIds.modal)).toBeTruthy();
		});

		it("lets a change of the hash through", async () => {
			const { registry, go, router } = await renderGuard("/a?piz=1");
			registry.report({ scope: "query" });

			await go("/a?piz=1#unten");

			await waitFor(() => expect(router.state.location.hash).toBe("#unten"));
			expect(screen.queryByTestId(coreTestIds.modal)).toBeNull();
		});

		it("asks once when reports with and without the scope are active, and lists all texts", async () => {
			const { registry, go } = await renderGuard("/a?piz=1");
			registry.report({ message: "Text eins" });
			registry.report({ message: "Text zwei", scope: "query" });

			await go("/a?piz=2");

			const message = (await screen.findByTestId(coreTestIds.modalMessage)).textContent ?? "";
			expect(message).toContain("Text eins");
			expect(message).toContain("Text zwei");
			expect(screen.getAllByTestId(coreTestIds.modal)).toHaveLength(1);
		});

		it("does not hold a change of the query once the report is withdrawn", async () => {
			const { registry, go, address } = await renderGuard("/a?piz=1");
			registry.report({ scope: "query" })();

			await go("/a?piz=2");

			await waitFor(() => expect(address()).toBe("/a?piz=2"));
			expect(screen.queryByTestId(coreTestIds.modal)).toBeNull();
		});
	});

	describe("bypassOnce", () => {
		it("lets a navigation through that the page starts itself, and keeps the report", async () => {
			const { registry, router, address } = await renderGuard("/a?piz=1");
			registry.report({ scope: "query" });

			await act(() => registry.bypassOnce(() => void router.navigate("/a?piz=2")));

			await waitFor(() => expect(address()).toBe("/a?piz=2"));
			expect(screen.queryByTestId(coreTestIds.modal)).toBeNull();
			expect(registry.hasChanges()).toBe(true);
		});

		it("holds the next change again, also when the action started no navigation", async () => {
			const { registry, go, address } = await renderGuard("/a?piz=1");
			registry.report({ scope: "query" });
			registry.bypassOnce(() => undefined);

			await go("/a?piz=2");

			expect(await screen.findByTestId(coreTestIds.modal)).toBeTruthy();
			expect(address()).toBe("/a?piz=1");
		});

		it("lets a change of path through as well", async () => {
			const { registry, router } = await renderGuard();
			registry.report({});

			await act(() => registry.bypassOnce(() => void router.navigate("/b")));

			await screen.findByText("Seite B");
			expect(screen.queryByTestId(coreTestIds.modal)).toBeNull();
		});
	});

	it("shows the text of the page instead of the general one", async () => {
		const { registry, go } = await renderGuard();
		registry.report({ message: "Der neue Patient wurde noch nicht gespeichert." });

		await go("/b");

		const message = await screen.findByTestId(coreTestIds.modalMessage);
		expect(message.textContent).toContain("Der neue Patient wurde noch nicht gespeichert.");
		expect(message.textContent).not.toContain("unsaved changes");
	});

	it("asks once for several reports and lists their texts, the general text only once", async () => {
		const { registry, go } = await renderGuard();
		registry.report({ message: "Text eins" });
		registry.report({});
		registry.report({ message: "Text zwei" });
		registry.report({});

		await go("/b");

		const message = (await screen.findByTestId(coreTestIds.modalMessage)).textContent ?? "";
		expect(message).toContain("Text eins");
		expect(message).toContain("Text zwei");
		expect(message.split("unsaved changes")).toHaveLength(2);
		expect(screen.getAllByTestId(coreTestIds.modal)).toHaveLength(1);
	});

	describe("closing or reloading the browser tab", () => {
		const unload = () => {
			const event = new Event("beforeunload", { cancelable: true });
			window.dispatchEvent(event);
			return event;
		};

		it("warns while something is reported", async () => {
			const { registry } = await renderGuard();
			registry.report({});

			expect(unload().defaultPrevented).toBe(true);
		});

		it("stays quiet when nothing is reported", async () => {
			await renderGuard();

			expect(unload().defaultPrevented).toBe(false);
		});

		it("stays quiet once the guard is gone", async () => {
			const { registry } = await renderGuard();
			registry.report({});
			cleanup();

			expect(unload().defaultPrevented).toBe(false);
		});
	});
});
