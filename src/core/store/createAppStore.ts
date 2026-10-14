import { combineReducers, configureStore, type EnhancedStore, type Reducer } from "@reduxjs/toolkit";
import type { PluginRegistry } from "../plugins/types";

/** The whole state: the core does not know the plugins, so their compartments are unknown to it. */
export type AppState = Record<string, unknown>;

export type AppStore = EnhancedStore<AppState>;

interface CreateAppStoreOptions {
	registry: PluginRegistry;
	/** Compartments of the core by name; none yet. A name must not be a plugin id. */
	coreSlices?: Record<string, Reducer>;
}

/**
 * Builds the global store of this start, called once by `src/app` after the
 * plugins started (architecture rule 5.1). Every active plugin with a
 * `reducer` gets one compartment under its id, whatever its slice is called;
 * switched-off, blocked, and failed plugins have none. The form of the store
 * does not change afterwards.
 */
export function createAppStore({ registry, coreSlices = {} }: CreateAppStoreOptions): AppStore {
	const reducers: Record<string, Reducer> = {};
	for (const { id, definition } of registry.active()) {
		if (definition.reducer) reducers[id] = definition.reducer;
	}
	for (const [name, reducer] of Object.entries(coreSlices)) {
		if (name in reducers) throw new Error(`the compartment '${name}' of the core is also the id of a plugin`);
		reducers[name] = reducer;
	}

	// Redux refuses a combination without any reducer.
	const reducer: Reducer<AppState> = Object.keys(reducers).length > 0 ? combineReducers(reducers) : (state = {}) => state;
	return configureStore({ reducer, devTools: import.meta.env.DEV });
}
