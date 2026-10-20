import { configureStore } from "@reduxjs/toolkit";
import { render, type RenderResult } from "@testing-library/react";
import type { ReactNode } from "react";
import { I18nextProvider } from "react-i18next";
import { MemoryRouter, useLocation } from "react-router";
import type { ActivePlugin } from "../../src/core/plugins/types";
import { initI18n, LoggerOriginProvider, PluginRegistryProvider, StoreProvider, type AppStore } from "../../src/core";
import { plugin } from "../../src/plugins/patient";
import { patientApi } from "../../src/plugins/patient/api";
import type { Patient } from "../../src/plugins/patient/types";
import { fakeConnection, type FakeAnswer } from "./fakeBackend";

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

/** Shows the current address (path and query) so that a test can read it. */
export const locationTestId = "test.location";
function LocationProbe() {
	const { pathname, search } = useLocation();
	return <span data-testid={locationTestId}>{pathname + search}</span>;
}

/**
 * Renders `ui` as the patient plugin finds it in the app: its own API on a fake
 * backend, the plugin registered with its context parameter, a router at
 * `location`, and the logger of origin `patient`.
 */
export async function renderWithPatient(ui: ReactNode, options: { location?: string; answers?: Record<string, FakeAnswer>; lng?: string; otherPlugins?: ActivePlugin[] } = {}) {
	const { location = "/patient/overview", answers = {}, lng = "en", otherPlugins = [] } = options;
	const i18n = await initI18n({ lng });
	i18n.addResourceBundle("de", "patient", plugin.i18n.de, true, true);
	i18n.addResourceBundle("en", "patient", plugin.i18n.en, true, true);
	i18n.addResourceBundle("fr", "patient", plugin.i18n.fr, true, true);
	const backend = fakeConnection(answers);
	const store: AppStore = configureStore({
		reducer: { [patientApi.reducerPath]: patientApi.reducer },
		middleware: (getDefault) => getDefault({ thunk: { extraArgument: { connection: backend.connection } } }).concat(patientApi.middleware),
	}) as unknown as AppStore;
	const registry = { active: () => [{ id: "patient", definition: plugin }, ...otherPlugins], statuses: () => [] };
	const rendered: RenderResult = render(
		<I18nextProvider i18n={i18n}>
			<PluginRegistryProvider registry={registry}>
				<StoreProvider store={store}>
					<LoggerOriginProvider origin="patient">
						<MemoryRouter initialEntries={[location]}>
							{ui}
							<LocationProbe />
						</MemoryRouter>
					</LoggerOriginProvider>
				</StoreProvider>
			</PluginRegistryProvider>
		</I18nextProvider>,
	);
	return { ...rendered, ...backend, store };
}
