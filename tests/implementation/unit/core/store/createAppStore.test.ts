import { createSlice } from "@reduxjs/toolkit";
import { describe, expect, it } from "vitest";
import type { PluginSelection } from "../../../../../src/core/config/types";
import { initI18n } from "../../../../../src/core/i18n/initI18n";
import { createLogging } from "../../../../../src/core/logging/createLogging";
import { createPluginRegistry } from "../../../../../src/core/plugins/createPluginRegistry";
import type { PluginCatalogue } from "../../../../../src/core/plugins/types";
import { createAppStore } from "../../../../../src/core/store/createAppStore";

const i18n = { de: {}, en: {}, fr: {} };

/** A slice with a counter; its own name has nothing to do with the plugin id. */
function counter(name = "counter", initial = 0) {
	return createSlice({ name, initialState: { value: initial }, reducers: { up: (state) => void (state.value += 1) } });
}

function entry(definition: Record<string, unknown>, ...requires: string[]) {
	return { manifest: { requires }, load: async () => ({ plugin: { i18n, ...definition } }) };
}

function enabled(...ids: string[]): PluginSelection {
	return { plugins: Object.fromEntries(ids.map((id) => [id, { enabled: true }])) };
}

async function registryOf(config: PluginSelection, catalogue: PluginCatalogue) {
	return createPluginRegistry({
		config,
		catalogue,
		i18n: await initI18n({ lng: "en" }),
		logger: createLogging().forOrigin("core"),
	});
}

describe("createAppStore: compartments of the plugins", () => {
	it("puts the reducer of each active plugin under its id, whatever the slice is called", async () => {
		const registry = await registryOf(enabled("a", "b"), {
			a: entry({ reducer: counter("something-else", 1).reducer }),
			b: entry({ reducer: counter("b", 5).reducer }),
		});

		const store = createAppStore({ registry });

		expect(store.getState()).toEqual({ a: { value: 1 }, b: { value: 5 } });
	});

	it("handles the actions of a plugin in its own compartment only", async () => {
		const a = counter("a");
		const registry = await registryOf(enabled("a", "b"), { a: entry({ reducer: a.reducer }), b: entry({ reducer: counter("b").reducer }) });
		const store = createAppStore({ registry });

		store.dispatch(a.actions.up());

		expect(store.getState()).toEqual({ a: { value: 1 }, b: { value: 0 } });
	});

	it("has no compartment for a plugin without a reducer", async () => {
		const registry = await registryOf(enabled("a", "b"), { a: entry({}), b: entry({ reducer: counter().reducer }) });

		expect(Object.keys(createAppStore({ registry }).getState())).toEqual(["b"]);
	});

	it("has no compartment for a plugin that is switched off", async () => {
		const registry = await registryOf(
			{ plugins: { a: { enabled: false }, b: { enabled: true } } },
			{ a: entry({ reducer: counter().reducer }), b: entry({ reducer: counter().reducer }) },
		);

		expect(Object.keys(createAppStore({ registry }).getState())).toEqual(["b"]);
	});

	it("has no compartment for a plugin that failed or is blocked by one that failed", async () => {
		const registry = await registryOf(enabled("a", "b", "c"), {
			a: entry({ reducer: counter().reducer }, "b"),
			b: entry({ reducer: "no function" }),
			c: entry({ reducer: counter().reducer }),
		});

		expect(Object.keys(createAppStore({ registry }).getState())).toEqual(["c"]);
	});

	it("builds a store without any compartment", async () => {
		const registry = await registryOf(enabled("a"), { a: entry({}) });

		expect(createAppStore({ registry }).getState()).toEqual({});
	});
});

describe("createAppStore: compartments of the core", () => {
	it("takes over the compartments of the core under the names given", async () => {
		const registry = await registryOf(enabled("a"), { a: entry({ reducer: counter().reducer }) });

		const store = createAppStore({ registry, coreSlices: { "core.thing": counter("x", 7).reducer } });

		expect(store.getState()).toEqual({ a: { value: 0 }, "core.thing": { value: 7 } });
	});

	it("refuses a compartment of the core whose name is a plugin id", async () => {
		const registry = await registryOf(enabled("a"), { a: entry({ reducer: counter().reducer }) });

		expect(() => createAppStore({ registry, coreSlices: { a: counter().reducer } })).toThrow("'a'");
	});
});

describe("createAppStore: failures", () => {
	it("lets a reducer that throws for the initial state fail the build", async () => {
		const registry = await registryOf(enabled("a"), {
			a: entry({
				reducer: () => {
					throw new Error("broken");
				},
			}),
		});

		expect(() => createAppStore({ registry })).toThrow("broken");
	});
});
