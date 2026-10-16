import { describe, expect, it, vi } from "vitest";
import { createSimulatedFetch, createSimulationState } from "../../../../../../src/app/dev/connectionSimulation/simulatedFetch";

const page = "http://localhost:5173";
const backend = "https://backend.et.localhost";

function setup() {
	const answer = new Response("echt", { status: 200 });
	const base = vi.fn<typeof fetch>(async () => answer);
	const state = createSimulationState();
	return { answer, base, state, simulated: createSimulatedFetch({ base, state, pageOrigin: page }) };
}

describe("simulated fetch: no switch on", () => {
	it("hands every request through untouched", async () => {
		const { simulated, base, answer } = setup();

		const response = await simulated(`${backend}/version`, { credentials: "include" });

		expect(response).toBe(answer);
		expect(base).toHaveBeenCalledExactlyOnceWith(`${backend}/version`, { credentials: "include" });
	});
});

describe("simulated fetch: backend not reachable", () => {
	it("fails a request to a foreign origin like a network error, without asking the backend", async () => {
		const { simulated, base, state } = setup();
		state.set({ unreachable: true });

		await expect(simulated(`${backend}/version`)).rejects.toBeInstanceOf(TypeError);

		expect(base).not.toHaveBeenCalled();
	});

	it("fails a request given as a Request or a URL object as well", async () => {
		const { simulated, state } = setup();
		state.set({ unreachable: true });

		await expect(simulated(new Request(`${backend}/version`))).rejects.toBeInstanceOf(TypeError);
		await expect(simulated(new URL(`${backend}/version`))).rejects.toBeInstanceOf(TypeError);
	});

	it.each([`${page}/config.json`, "/plugins.json", "plugins.json"])("leaves the request to the own origin alone: %s", async (address) => {
		const { simulated, base, state } = setup();
		state.set({ unreachable: true });

		await simulated(address);

		expect(base).toHaveBeenCalledOnce();
	});

	it("works again after the switch is turned off", async () => {
		const { simulated, state, answer } = setup();
		state.set({ unreachable: true });
		state.set({ unreachable: false });

		await expect(simulated(`${backend}/version`)).resolves.toBe(answer);
	});
});

describe("simulated fetch: backend answers with the error 500", () => {
	it("answers a request to a foreign origin with the status 500, without asking the backend", async () => {
		const { simulated, base, state } = setup();
		state.set({ serverError: true });

		const response = await simulated(`${backend}/version`);

		expect(response.status).toBe(500);
		expect(base).not.toHaveBeenCalled();
	});

	it("leaves the request to the own origin alone", async () => {
		const { simulated, base, state } = setup();
		state.set({ serverError: true });

		await simulated(`${page}/config.json`);

		expect(base).toHaveBeenCalledOnce();
	});

	it("lets no answer win over the error 500 when both switches are on", async () => {
		const { simulated, state } = setup();
		state.set({ unreachable: true, serverError: true });

		await expect(simulated(`${backend}/version`)).rejects.toBeInstanceOf(TypeError);
	});
});

describe("simulation state", () => {
	it("starts with both switches off, changes only the named one, and notifies", () => {
		const state = createSimulationState();
		const listener = vi.fn();
		state.subscribe(listener);

		expect(state.get()).toEqual({ unreachable: false, serverError: false });
		state.set({ serverError: true });

		expect(state.get()).toEqual({ unreachable: false, serverError: true });
		expect(listener).toHaveBeenCalledOnce();
	});

	it("keeps the same snapshot until something changes, and stops notifying after unsubscribe", () => {
		const state = createSimulationState();
		const listener = vi.fn();
		const unsubscribe = state.subscribe(listener);

		expect(state.get()).toBe(state.get());
		unsubscribe();
		state.set({ unreachable: true });

		expect(listener).not.toHaveBeenCalled();
	});
});
