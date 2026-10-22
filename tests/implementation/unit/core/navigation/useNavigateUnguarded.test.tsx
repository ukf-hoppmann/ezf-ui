import { ThemeProvider } from "@mui/material";
import { act, cleanup, render, screen, waitFor } from "@testing-library/react";
import { useEffect } from "react";
import { I18nextProvider } from "react-i18next";
import { createMemoryRouter, Outlet, RouterProvider } from "react-router";
import { afterEach, describe, expect, it } from "vitest";
import { coreTestIds, createModals, initI18n, ModalHost, theme, unsavedChanges, useNavigateUnguarded } from "../../../../../src/core";
import { UnsavedChangesGuard } from "../../../../../src/core/navigation/UnsavedChangesGuard";

let navigateUnguarded: ReturnType<typeof useNavigateUnguarded> | undefined;
const withdrawals: (() => void)[] = [];

/** Reports unsaved changes of a page that holds the query too; withdrawn after the test. */
function reportChanges() {
	withdrawals.push(unsavedChanges.report({ scope: "query" }));
}

function Probe() {
	const navigate = useNavigateUnguarded();
	useEffect(() => {
		navigateUnguarded = navigate;
	});
	return <p>Seite A</p>;
}

async function renderPage() {
	const i18n = await initI18n({ lng: "en" });
	const modals = createModals();
	const router = createMemoryRouter(
		[
			{
				path: "/",
				element: (
					<>
						<UnsavedChangesGuard registry={unsavedChanges} modals={modals} />
						<Outlet />
					</>
				),
				children: [
					{ path: "a", element: <Probe /> },
					{ path: "b", element: <p>Seite B</p> },
				],
			},
		],
		{ initialEntries: ["/a?piz=1"] },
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
	return { router, address: () => router.state.location.pathname + router.state.location.search };
}

describe("useNavigateUnguarded", () => {
	afterEach(() => {
		cleanup();
		withdrawals.splice(0).forEach((withdraw) => withdraw());
		navigateUnguarded = undefined;
		expect(unsavedChanges.getSnapshot()).toEqual([]);
	});

	it("navigates without a question although the page has unsaved changes, and keeps the report", async () => {
		const { address } = await renderPage();
		reportChanges();

		await act(async () => navigateUnguarded?.("/a?piz=2"));

		await waitFor(() => expect(address()).toBe("/a?piz=2"));
		expect(screen.queryByTestId(coreTestIds.modal)).toBeNull();
		expect(unsavedChanges.hasChanges()).toBe(true);
	});

	it("passes the options on", async () => {
		const { router } = await renderPage();
		reportChanges();

		await act(async () => navigateUnguarded?.("/a?piz=2", { replace: true }));

		await waitFor(() => expect(router.state.location.search).toBe("?piz=2"));
		expect(router.state.historyAction).toBe("REPLACE");
	});

	it("holds the next change again", async () => {
		const { router, address } = await renderPage();
		reportChanges();
		await act(async () => navigateUnguarded?.("/a?piz=2"));
		await waitFor(() => expect(address()).toBe("/a?piz=2"));

		await act(() => void router.navigate("/b"));

		expect(await screen.findByTestId(coreTestIds.modal)).toBeTruthy();
		expect(address()).toBe("/a?piz=2");
	});

	it("is the same function over renderings", async () => {
		await renderPage();
		const first = navigateUnguarded;

		await act(async () => navigateUnguarded?.("/a?piz=2"));

		expect(navigateUnguarded).toBe(first);
	});
});
