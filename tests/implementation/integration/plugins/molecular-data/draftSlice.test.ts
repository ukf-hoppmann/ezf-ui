import { describe, expect, it } from "vitest";
import { coreContributions } from "../../../../../src/app/coreContributions";
import { catalogue } from "../../../../../src/app/plugins/catalogue";
import { startPlugins } from "../../../../../src/app/plugins/startPlugins";
import { createAppStore, initI18n, type PluginSelection } from "../../../../../src/core";
import { draftActions, selectPatientDraft } from "../../../../../src/plugins/molecular-data/selection/draftSlice";
import { fakeConnection } from "../../../../helpers/fakeBackend";

const config: PluginSelection = { plugins: { patient: { enabled: true }, "molecular-data": { enabled: true, features: { filter: true } } } };

async function start() {
	const i18n = await initI18n({ lng: "en" });
	const registry = await startPlugins({ config, catalogue, i18n, coreContributions });
	if (!registry) throw new Error("the plugins did not start");
	return createAppStore({ registry, connection: fakeConnection().connection });
}

const anna = { patient_id: "a", first_name: "Anna", last_name: "Muster", primary_hospital_id: "1" };

describe("the draft slice of molecular-data", () => {
	it("lies under the key molecular-data and starts empty", async () => {
		const store = await start();

		expect(Object.keys(store.getState())).toContain("molecular-data");
		expect(selectPatientDraft(store.getState())).toEqual({ added: [], chosen: {}, removed: [] });
		expect(store.getState()["molecular-data"]).toBe(selectPatientDraft(store.getState()));
	});

	it("changes through its actions", async () => {
		const store = await start();

		store.dispatch(draftActions.added(anna));
		store.dispatch(draftActions.chosen({ patientId: "a", analysisId: "x" }));
		store.dispatch(draftActions.removed("loaded"));
		expect(selectPatientDraft(store.getState())).toEqual({ added: [anna], chosen: { a: "x" }, removed: ["loaded"] });

		store.dispatch(draftActions.restored("loaded"));
		store.dispatch(draftActions.reset("a"));
		expect(selectPatientDraft(store.getState())).toEqual({ added: [anna], chosen: {}, removed: [] });
	});

	it("is emptied by discarded", async () => {
		const store = await start();
		store.dispatch(draftActions.added(anna));
		store.dispatch(draftActions.removed("loaded"));

		store.dispatch(draftActions.discarded());

		expect(selectPatientDraft(store.getState())).toEqual({ added: [], chosen: {}, removed: [] });
	});
});
