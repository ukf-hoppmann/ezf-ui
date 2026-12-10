import { configureStore } from "@reduxjs/toolkit";
import { render, type RenderResult } from "@testing-library/react";
import type { ReactNode } from "react";
import { I18nextProvider } from "react-i18next";
import { createMemoryRouter, MemoryRouter, RouterProvider } from "react-router";
import type { ActivePlugin } from "../../src/core/plugins/types";
import { initI18n, LoggerOriginProvider, PluginRegistryProvider, StoreProvider, type AppStore, type PluginApi } from "../../src/core";
import { plugin } from "../../src/plugins/patient";
import { patientApi } from "../../src/plugins/patient/api";
import type { Patient } from "../../src/plugins/patient/types";
import { UnsavedChangesGuard } from "../../src/core/navigation/UnsavedChangesGuard";
import { LocationProbe } from "./LocationProbe";
import { fakeConnection, type FakeAnswer } from "./fakeBackend";
import { activePlugin, fakeRegistry } from "./fakePlugins";

export const anna: Patient = {
	id: "id-1",
	first_name: "Anna",
	last_name: "Muster",
	date_of_birth: "1980-01-02",
	sex: "f",
	primary_hospital_id: "05687261",
	identifiers: [],
};

export const jsonAnswer = (body: unknown) => new Response(JSON.stringify(body), { headers: { "Content-Type": "application/json" } });

/** The backend's rejection of saving the patient: an error status with the error contract (snake_case) in the body. */
export const persistRejection = () =>
	new Response(
		JSON.stringify({
			status: 500,
			code: "patient_persistence_failed",
			user_message: "Failed to persist patient data",
			detailed_message: "plugin database operation failed: Violation of UNIQUE KEY constraint",
		}),
		{ status: 500, headers: { "Content-Type": "application/json" } },
	);

export const locationTestId = "test.location";

/**
 * Renders `ui` as the patient plugin finds it in the app: its own API on a fake
 * backend, the plugin registered with its context parameter, a router at
 * `location`, and the logger of origin `patient`. `otherPlugins` are registered
 * next to it, with their texts, their compartment, and their own API in the store.
 */
export async function renderWithPatient(ui: ReactNode, options: { location?: string; answers?: Record<string, FakeAnswer>; lng?: string; otherPlugins?: ActivePlugin[]; guard?: boolean } = {}) {
	const { location = "/core/overview", answers = {}, lng = "en", otherPlugins = [], guard = false } = options;
	const i18n = await initI18n({ lng });
	i18n.addResourceBundle("de", "patient", plugin.i18n.de, true, true);
	i18n.addResourceBundle("en", "patient", plugin.i18n.en, true, true);
	i18n.addResourceBundle("fr", "patient", plugin.i18n.fr, true, true);
	// Further plugins bring their texts (namespace = id) and their own API, as the app would register them.
	for (const { id, definition } of otherPlugins) {
		for (const lng of ["de", "en", "fr"] as const) i18n.addResourceBundle(lng, id, definition.i18n[lng], true, true);
	}
	const apis: PluginApi[] = [patientApi, ...otherPlugins.flatMap(({ definition }) => (definition.api ? [definition.api] : []))];
	const backend = fakeConnection(answers);
	const store: AppStore = configureStore({
		reducer: {
			...Object.fromEntries(otherPlugins.flatMap(({ id, definition }) => (definition.reducer ? [[id, definition.reducer]] : []))),
			...Object.fromEntries(apis.map((api) => [api.reducerPath, api.reducer])),
		},
		middleware: (getDefault) => getDefault({ thunk: { extraArgument: { connection: backend.connection } } }).concat(apis.map((api) => api.middleware)),
	}) as unknown as AppStore;
	const registry = fakeRegistry([activePlugin("patient", plugin), ...otherPlugins]);
	// With `guard` the data router of the app and its `UnsavedChangesGuard` stand around `ui`, so that the core asks before an address change.
	const router = guard
		? createMemoryRouter(
				[
					{
						path: "*",
						element: (
							<>
								<UnsavedChangesGuard />
								{ui}
								<LocationProbe testId={locationTestId} />
							</>
						),
					},
				],
				{ initialEntries: [location] },
			)
		: undefined;
	const rendered: RenderResult = render(
		<I18nextProvider i18n={i18n}>
			<PluginRegistryProvider registry={registry}>
				<StoreProvider store={store}>
					<LoggerOriginProvider origin="patient">
						{router ? (
							<RouterProvider router={router} />
						) : (
							<MemoryRouter initialEntries={[location]}>
								{ui}
								<LocationProbe testId={locationTestId} />
							</MemoryRouter>
						)}
					</LoggerOriginProvider>
				</StoreProvider>
			</PluginRegistryProvider>
		</I18nextProvider>,
	);
	return { ...rendered, ...backend, store, router };
}
