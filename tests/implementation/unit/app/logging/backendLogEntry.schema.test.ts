import { describe, expect, it } from "vitest";
import { backendLogProblems } from "../../../../helpers/backendLogRequest";

const valid = {
	logLevel: "error",
	element: "process-manager.save-button",
	action: "click",
	message: "POST childForm failed",
	logObject: {
		id: "a3f9c2d1",
		error: { name: "TypeError", message: "Failed to fetch", stack: "TypeError: …", cause: { name: "NonError", message: "x" } },
		data: { beliebig: ["JSON", 1, null] },
	},
};

describe("backendLogEntry.schema.json", () => {
	it("accepts an entry in the format LogFromUx", () => {
		expect(backendLogProblems(valid)).toEqual([]);
	});

	it("accepts the smallest entry: level, element and the id", () => {
		expect(backendLogProblems({ logLevel: "warn", element: "core", logObject: { id: "a3f9c2d1" } })).toEqual([]);
	});

	it.each([
		["a missing level", { ...valid, logLevel: undefined }, "logLevel"],
		["an unknown level", { ...valid, logLevel: "fatal" }, "logLevel"],
		["a missing element", { ...valid, element: undefined }, "element"],
		["an empty action", { ...valid, action: "" }, "action"],
		["a missing logObject", { ...valid, logObject: undefined }, "logObject"],
		["a missing id", { ...valid, logObject: { ...valid.logObject, id: undefined } }, "id"],
		["an id that is no hex id", { ...valid, logObject: { ...valid.logObject, id: "XYZ" } }, "/logObject/id"],
		["an error without a message", { ...valid, logObject: { id: "a3f9c2d1", error: { name: "Error" } } }, "message"],
		["a field of the old format", { ...valid, sessionId: "5c1e0b7f9a2d4e6b8c0a1f3e5d7b9c2a" }, "additional properties"],
		["time on the top level", { ...valid, time: "2026-09-30T14:32:05.123Z" }, "additional properties"],
	])("rejects %s", (_name, body, field) => {
		expect(backendLogProblems(body).join("; ")).toContain(field);
	});
});
