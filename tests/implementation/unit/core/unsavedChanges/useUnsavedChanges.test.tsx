import { cleanup, renderHook } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { unsavedChanges } from "../../../../../src/core/unsavedChanges/unsavedChanges";
import { useUnsavedChanges } from "../../../../../src/core/unsavedChanges/useUnsavedChanges";

describe("useUnsavedChanges", () => {
	afterEach(() => {
		cleanup();
		expect(unsavedChanges.getSnapshot()).toEqual([]);
	});

	it("reports while the page has changes and withdraws when it has none", () => {
		const { rerender } = renderHook(({ dirty }) => useUnsavedChanges(dirty), { initialProps: { dirty: false } });
		expect(unsavedChanges.hasChanges()).toBe(false);

		rerender({ dirty: true });
		expect(unsavedChanges.hasChanges()).toBe(true);

		rerender({ dirty: false });
		expect(unsavedChanges.hasChanges()).toBe(false);
	});

	it("passes the message of the page on", () => {
		renderHook(() => useUnsavedChanges(true, { message: "Neuer Patient" }));
		expect(unsavedChanges.getSnapshot()).toEqual([{ message: "Neuer Patient" }]);
	});

	it("takes a changed message over", () => {
		const { rerender } = renderHook(({ message }) => useUnsavedChanges(true, { message }), { initialProps: { message: "A" } });
		rerender({ message: "B" });
		expect(unsavedChanges.getSnapshot()).toEqual([{ message: "B" }]);
	});

	it("withdraws when the page goes away", () => {
		const { unmount } = renderHook(() => useUnsavedChanges(true));
		expect(unsavedChanges.hasChanges()).toBe(true);

		unmount();
		expect(unsavedChanges.hasChanges()).toBe(false);
	});

	it("keeps the reports of several pages apart", () => {
		const one = renderHook(() => useUnsavedChanges(true, { message: "A" }));
		renderHook(() => useUnsavedChanges(true, { message: "B" }));

		one.unmount();
		expect(unsavedChanges.getSnapshot()).toEqual([{ message: "B" }]);
	});

	it("passes the scope of the page on", () => {
		renderHook(() => useUnsavedChanges(true, { scope: "query" }));
		expect(unsavedChanges.getSnapshot()).toEqual([{ scope: "query" }]);
		expect(unsavedChanges.holdsQuery()).toBe(true);
	});

	it("takes a changed scope over", () => {
		const { rerender } = renderHook(({ scope }) => useUnsavedChanges(true, { scope }), {
			initialProps: { scope: "query" as "path" | "query" },
		});
		rerender({ scope: "path" });
		expect(unsavedChanges.getSnapshot()).toEqual([{ scope: "path" }]);
		expect(unsavedChanges.holdsQuery()).toBe(false);
	});

	it("passes message and scope together", () => {
		renderHook(() => useUnsavedChanges(true, { message: "A", scope: "query" }));
		expect(unsavedChanges.getSnapshot()).toEqual([{ message: "A", scope: "query" }]);
	});
});
