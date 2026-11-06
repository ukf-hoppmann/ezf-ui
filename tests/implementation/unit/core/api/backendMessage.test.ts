import { describe, expect, it } from "vitest";
import { backendMessageOf } from "../../../../../src/core/api/backendMessage";

describe("backendMessageOf", () => {
	it("reads the user message and the detailed message of an error answer", () => {
		const error = { status: 403, data: { userMessage: "Keine Berechtigung", detailedMessage: "role missing" } };

		expect(backendMessageOf(error)).toEqual({ message: "Keine Berechtigung", details: "role missing" });
	});

	it("reads a user message without details", () => {
		expect(backendMessageOf({ status: 400, data: { userMessage: "PIZ existiert" } })).toEqual({ message: "PIZ existiert" });
	});

	it("finds no message for an error with a kind, even when its body has one", () => {
		expect(backendMessageOf({ status: 500, kind: "unreachable", data: { userMessage: "x" } })).toBeUndefined();
		expect(backendMessageOf({ status: 401, kind: "unauthorized", data: { userMessage: "x" } })).toBeUndefined();
	});

	it("finds no message without a usable user message", () => {
		expect(backendMessageOf({ status: 400, data: null })).toBeUndefined();
		expect(backendMessageOf({ status: 400, data: { userMessage: "" } })).toBeUndefined();
		expect(backendMessageOf({ status: 400, data: { userMessage: 42 } })).toBeUndefined();
		expect(backendMessageOf({ status: "PARSING_ERROR", originalStatus: 400, data: "<html>", error: "SyntaxError" })).toBeUndefined();
	});

	it("finds no message in values that are no request error", () => {
		expect(backendMessageOf(new Error("boom"))).toBeUndefined();
		expect(backendMessageOf(undefined)).toBeUndefined();
		expect(backendMessageOf("text")).toBeUndefined();
		expect(backendMessageOf({ data: { userMessage: "no status" } })).toBeUndefined();
	});
});
