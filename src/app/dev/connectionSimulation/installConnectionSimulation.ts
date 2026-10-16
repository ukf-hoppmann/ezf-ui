// TEMPORARY (TASK-040): removed again with `git revert` of the commit "temporär" after the manual test.
import { createSimulatedFetch, createSimulationState } from "./simulatedFetch";

/** The switches of the simulation; the page `/dev/core/connection` sets them. */
export const simulation = createSimulationState();

/**
 * Replaces the global `fetch` of the browser by one that can fail requests to the backend. Called by
 * `main.tsx` in development mode only, before anything asks the backend.
 */
export function installConnectionSimulation(): void {
	const base = globalThis.fetch.bind(globalThis);
	globalThis.fetch = createSimulatedFetch({ base, state: simulation, pageOrigin: globalThis.location.origin });
}
