// TEMPORARY (TASK-040): removed again with `git revert` of the commit "temporär" after the manual test.

/** What the developer has switched on. */
export interface ConnectionSimulation {
	/** Requests to a foreign origin fail like a network error. */
	unreachable: boolean;
	/** Requests to a foreign origin are answered with the status 500. */
	serverError: boolean;
}

export interface SimulationState {
	/** The same object until something changes (for `useSyncExternalStore`). */
	get(): ConnectionSimulation;
	set(patch: Partial<ConnectionSimulation>): void;
	subscribe(listener: () => void): () => void;
}

export function createSimulationState(): SimulationState {
	let current: ConnectionSimulation = { unreachable: false, serverError: false };
	const listeners = new Set<() => void>();
	return {
		get: () => current,
		set(patch) {
			current = { ...current, ...patch };
			for (const listener of [...listeners]) listener();
		},
		subscribe(listener) {
			listeners.add(listener);
			return () => {
				listeners.delete(listener);
			};
		},
	};
}

interface SimulatedFetchOptions {
	/** The real `fetch`. */
	base: typeof fetch;
	state: SimulationState;
	/** Requests to this origin (the files of the application itself) are never touched. */
	pageOrigin: string;
}

function addressOf(input: Parameters<typeof fetch>[0]): string {
	if (typeof input === "string") return input;
	if (input instanceof URL) return input.href;
	return input.url;
}

/**
 * A `fetch` that, while a switch is on, lets requests to a foreign origin (the backend) fail; the
 * files of the application itself (`config.json`, `plugins.json`) and everything else pass through.
 */
export function createSimulatedFetch({ base, state, pageOrigin }: SimulatedFetchOptions): typeof fetch {
	return async (input, init) => {
		const { unreachable, serverError } = state.get();
		if (!unreachable && !serverError) return base(input, init);

		const foreign = new URL(addressOf(input), `${pageOrigin}/`).origin !== pageOrigin;
		if (!foreign) return base(input, init);

		if (unreachable) throw new TypeError("Failed to fetch (simulated)");
		return new Response(null, { status: 500, statusText: "Simulated error" });
	};
}
