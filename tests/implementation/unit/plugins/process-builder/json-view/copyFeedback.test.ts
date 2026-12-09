import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { createCopyFeedback } from "../../../../../../src/plugins/process-builder/json-view/copyFeedback";

describe("createCopyFeedback", () => {
	beforeEach(() => vi.useFakeTimers());
	afterEach(() => vi.useRealTimers());

	it("is false at first, true after show, false again after the duration", () => {
		const feedback = createCopyFeedback(2000);
		expect(feedback.getSnapshot()).toBe(false);
		feedback.show();
		expect(feedback.getSnapshot()).toBe(true);
		vi.advanceTimersByTime(1999);
		expect(feedback.getSnapshot()).toBe(true);
		vi.advanceTimersByTime(1);
		expect(feedback.getSnapshot()).toBe(false);
	});

	it("uses 2000 ms by default", () => {
		const feedback = createCopyFeedback();
		feedback.show();
		vi.advanceTimersByTime(1999);
		expect(feedback.getSnapshot()).toBe(true);
		vi.advanceTimersByTime(1);
		expect(feedback.getSnapshot()).toBe(false);
	});

	it("tells the listeners on each change and not after they are removed", () => {
		const feedback = createCopyFeedback(100);
		const listener = vi.fn();
		const unsubscribe = feedback.subscribe(listener);
		feedback.show();
		expect(listener).toHaveBeenCalledTimes(1);
		vi.advanceTimersByTime(100);
		expect(listener).toHaveBeenCalledTimes(2);
		unsubscribe();
		feedback.show();
		expect(listener).toHaveBeenCalledTimes(2);
	});

	it("extends the time when shown again", () => {
		const feedback = createCopyFeedback(100);
		feedback.show();
		vi.advanceTimersByTime(80);
		feedback.show();
		vi.advanceTimersByTime(80);
		expect(feedback.getSnapshot()).toBe(true);
		vi.advanceTimersByTime(20);
		expect(feedback.getSnapshot()).toBe(false);
	});
});
