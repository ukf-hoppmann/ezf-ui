import { describe, expect, it, vi } from "vitest";
import { createUnsavedChanges } from "../../../../../src/core/unsavedChanges/createUnsavedChanges";

describe("createUnsavedChanges", () => {
	it("has no report at the start", () => {
		const registry = createUnsavedChanges();
		expect(registry.getSnapshot()).toEqual([]);
		expect(registry.hasChanges()).toBe(false);
	});

	it("lists a report until it is withdrawn", () => {
		const registry = createUnsavedChanges();
		const withdraw = registry.report({ message: "Neuer Patient" });

		expect(registry.hasChanges()).toBe(true);
		expect(registry.getSnapshot()).toEqual([{ message: "Neuer Patient" }]);

		withdraw();
		expect(registry.hasChanges()).toBe(false);
		expect(registry.getSnapshot()).toEqual([]);
	});

	it("keeps several reports side by side, in the order of reporting", () => {
		const registry = createUnsavedChanges();
		const first = registry.report({ message: "A" });
		registry.report({});
		registry.report({ message: "C" });

		expect(registry.getSnapshot()).toEqual([{ message: "A" }, {}, { message: "C" }]);

		first();
		expect(registry.getSnapshot()).toEqual([{}, { message: "C" }]);
	});

	it("withdraws only its own report, also when two reports look the same", () => {
		const registry = createUnsavedChanges();
		const first = registry.report({ message: "A" });
		registry.report({ message: "A" });

		first();
		first();
		expect(registry.getSnapshot()).toHaveLength(1);
	});

	it("returns the same snapshot until something changes", () => {
		const registry = createUnsavedChanges();
		registry.report({});
		expect(registry.getSnapshot()).toBe(registry.getSnapshot());
	});

	it("tells subscribers about reports and withdrawals, not after unsubscribing", () => {
		const registry = createUnsavedChanges();
		const listener = vi.fn();
		const unsubscribe = registry.subscribe(listener);

		const withdraw = registry.report({});
		withdraw();
		expect(listener).toHaveBeenCalledTimes(2);

		unsubscribe();
		registry.report({});
		expect(listener).toHaveBeenCalledTimes(2);
	});
});
