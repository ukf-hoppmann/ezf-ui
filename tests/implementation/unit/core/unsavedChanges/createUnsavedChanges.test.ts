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

	it("holds the query only for reports that ask for it", () => {
		const registry = createUnsavedChanges();
		expect(registry.holdsQuery()).toBe(false);

		registry.report({});
		registry.report({ scope: "path" });
		expect(registry.holdsQuery()).toBe(false);

		const withdraw = registry.report({ scope: "query" });
		expect(registry.holdsQuery()).toBe(true);
		expect(registry.hasChanges()).toBe(true);

		withdraw();
		expect(registry.holdsQuery()).toBe(false);
	});

	describe("bypassOnce", () => {
		it("is bypassed only while the action runs, and passes its result on", () => {
			const registry = createUnsavedChanges();
			expect(registry.isBypassed()).toBe(false);

			const seen: boolean[] = [];
			const result = registry.bypassOnce(() => {
				seen.push(registry.isBypassed());
				return 42;
			});

			expect(seen).toEqual([true]);
			expect(result).toBe(42);
			expect(registry.isBypassed()).toBe(false);
		});

		it("is not bypassed any more after the action threw", () => {
			const registry = createUnsavedChanges();

			expect(() =>
				registry.bypassOnce(() => {
					throw new Error("boom");
				}),
			).toThrow("boom");

			expect(registry.isBypassed()).toBe(false);
		});

		it("stays bypassed until the outer action ends when nested", () => {
			const registry = createUnsavedChanges();
			const seen: boolean[] = [];

			registry.bypassOnce(() => {
				registry.bypassOnce(() => seen.push(registry.isBypassed()));
				seen.push(registry.isBypassed());
			});

			expect(seen).toEqual([true, true]);
			expect(registry.isBypassed()).toBe(false);
		});

		it("keeps the reports", () => {
			const registry = createUnsavedChanges();
			registry.report({});

			registry.bypassOnce(() => undefined);

			expect(registry.hasChanges()).toBe(true);
		});
	});
});
