import { describe, expect, it } from "vitest";
import type { AppState } from "../../../../../src/core";
import { processManagerReducer, selectProcessSort, selectShowInactive, setProcessSort, setShowInactive } from "../../../../../src/plugins/process-manager/tree/processSort";

const stateOf = (compartment: ReturnType<typeof processManagerReducer>) => ({ "process-manager": compartment }) as unknown as AppState;

describe("showInactive", () => {
	it("starts on: the inactive processes are shown", () => {
		const state = processManagerReducer(undefined, { type: "init" });

		expect(selectShowInactive(stateOf(state))).toBe(true);
	});

	it("takes over the choice and leaves the sort as it was", () => {
		const sorted = processManagerReducer(undefined, setProcessSort({ order: "template" }));
		const state = processManagerReducer(sorted, setShowInactive(false));

		expect(selectShowInactive(stateOf(state))).toBe(false);
		expect(selectProcessSort(stateOf(state))).toEqual({ order: "template", direction: "newest" });
		expect(selectShowInactive(stateOf(processManagerReducer(state, setShowInactive(true))))).toBe(true);
	});
});

describe("processSort", () => {
	it("starts by time, the newest first", () => {
		const state = processManagerReducer(undefined, { type: "init" });

		expect(selectProcessSort(stateOf(state))).toEqual({ order: "time", direction: "newest" });
	});

	it("takes over a new order and keeps the direction", () => {
		const state = processManagerReducer(undefined, setProcessSort({ order: "template" }));

		expect(selectProcessSort(stateOf(state))).toEqual({ order: "template", direction: "newest" });
	});

	it("takes over a new direction and keeps the order", () => {
		const grouped = processManagerReducer(undefined, setProcessSort({ order: "template" }));
		const state = processManagerReducer(grouped, setProcessSort({ direction: "oldest" }));

		expect(selectProcessSort(stateOf(state))).toEqual({ order: "template", direction: "oldest" });
	});
});
