import { describe, expect, it } from "vitest";
import { toBackendPayload } from "../../../../../src/core/logging/backendPayload";
import { toLoggable } from "../../../../../src/core/logging/toLoggable";
import type { LogEntry } from "../../../../../src/core/logging/types";

const base: LogEntry = {
	id: "a3f9c2d1",
	time: "2026-09-30T14:32:05.123Z",
	level: "error",
	origin: "process-manager",
	route: "/patients/123/process",
};

const convert = (value: unknown) => toLoggable(value);

const logObjectOf = (payload: Record<string, unknown>) => payload.logObject as Record<string, unknown>;

describe("toBackendPayload: fields", () => {
	it("sends the format LogFromUx: level, element, action, message and the id in logObject", () => {
		const entry: LogEntry = {
			...base,
			element: "process-manager.save-button",
			action: "click",
			message: "POST childForm failed",
		};

		expect(toBackendPayload(entry, convert)).toEqual({
			logLevel: "error",
			element: "process-manager.save-button",
			action: "click",
			message: "POST childForm failed",
			logObject: { id: "a3f9c2d1" },
		});
	});

	it("puts the origin into element when the entry has no element", () => {
		expect(toBackendPayload(base, convert).element).toBe("process-manager");
		expect(toBackendPayload({ ...base, element: "" }, convert).element).toBe("process-manager");
	});

	it("leaves out empty fields", () => {
		const payload = toBackendPayload({ ...base, action: undefined, message: "", data: undefined }, convert);

		expect(payload).toEqual({ logLevel: "error", element: "process-manager", logObject: { id: "a3f9c2d1" } });
	});

	it("does not send time, origin, route, userMessage and fields the format does not know", () => {
		const entry = { ...base, userMessage: "process-manager:errors.save", extra: "x" } as LogEntry;
		const payload = toBackendPayload(entry, convert);
		const text = JSON.stringify(payload);

		expect(Object.keys(payload).sort()).toEqual(["element", "logLevel", "logObject"]);
		expect(text).not.toContain(base.time);
		expect(text).not.toContain(base.route);
		expect(text).not.toContain("errors.save");
		expect(text).not.toContain("extra");
	});
});

describe("toBackendPayload: data", () => {
	it("converts data with the given function, so that the configured limits apply", () => {
		const data = { text: "abcdef", list: [1, 2, 3] };
		const payload = toBackendPayload({ ...base, data }, (value) => toLoggable(value, { stringLength: 3, entries: 2 }));

		expect(logObjectOf(payload).data).toEqual({ text: "abc[truncated]", list: [1, 2, "[truncated]"] });
	});

	it("survives cycles", () => {
		const data: Record<string, unknown> = { name: "loop" };
		data.self = data;

		expect(JSON.stringify(toBackendPayload({ ...base, data }, convert))).toContain("[Circular]");
	});
});

describe("toBackendPayload: error", () => {
	it("sends an Error as name, message and stack", () => {
		const error = new TypeError("Failed to fetch");
		const payload = toBackendPayload({ ...base, error }, convert);

		expect(logObjectOf(payload).error).toEqual({ name: "TypeError", message: "Failed to fetch", stack: error.stack });
	});

	it("nests the cause in the same form", () => {
		const error = new Error("outer", { cause: new RangeError("inner") });
		const payload = toBackendPayload({ ...base, error }, convert);

		expect(logObjectOf(payload).error).toMatchObject({ name: "Error", cause: { name: "RangeError", message: "inner" } });
	});

	it("leaves out a missing stack instead of sending null", () => {
		const error = new Error("no stack");
		error.stack = undefined;

		expect(logObjectOf(toBackendPayload({ ...base, error }, convert)).error).toEqual({ name: "Error", message: "no stack" });
	});

	it.each([
		["a thrown text", "boom", "boom"],
		["a number", 42, "42"],
		["a plain object", { code: 7 }, '{"code":7}'],
	])("sends %s as NonError", (_name, error, message) => {
		expect(logObjectOf(toBackendPayload({ ...base, error }, convert)).error).toEqual({ name: "NonError", message });
	});

	it("sends a cause that is no error as NonError", () => {
		const error = new Error("outer", { cause: "the reason" });

		expect(logObjectOf(toBackendPayload({ ...base, error }, convert)).error).toMatchObject({
			cause: { name: "NonError", message: "the reason" },
		});
	});

	it("sends null as error like any other value that is no error", () => {
		expect(logObjectOf(toBackendPayload({ ...base, error: null }, convert)).error).toEqual({ name: "NonError", message: "null" });
	});
});
