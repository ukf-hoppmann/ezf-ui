import { describe, expect, it } from "vitest";
import { backendMessageOf, readBackendMessage, requestErrorCode } from "../../../../../src/core/api/backendMessage";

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

describe("readBackendMessage", () => {
	it("reads the snake_case format of a plugin endpoint error", () => {
		const data = { status: 500, code: "patient_persistence_failed", user_message: "Failed", detailed_message: "db failed" };

		expect(readBackendMessage(data)).toEqual({ message: "Failed", details: "db failed", code: "patient_persistence_failed" });
	});

	it("reads the camelCase format of the API layer", () => {
		expect(readBackendMessage({ userMessage: "Nein", detailedMessage: "Grund" })).toEqual({ message: "Nein", details: "Grund" });
	});

	it("prefers snake_case over camelCase", () => {
		const data = { user_message: "snake", detailed_message: "snake detail", userMessage: "camel", detailedMessage: "camel detail" };

		expect(readBackendMessage(data)).toEqual({ message: "snake", details: "snake detail" });
	});

	it("takes the display hint when severity and behavior are known", () => {
		const data = { user_message: "x", display_handling: { severity: "warning", behavior: "dismissable" } };

		expect(readBackendMessage(data)).toEqual({ message: "x", display: { severity: "warning", behavior: "dismissable" } });
	});

	it("leaves out the display hint when it is missing or has unknown values", () => {
		expect(readBackendMessage({ user_message: "x" })).toEqual({ message: "x" });
		expect(readBackendMessage({ user_message: "x", display_handling: { severity: "fatal", behavior: "transient" } })).toEqual({ message: "x" });
		expect(readBackendMessage({ user_message: "x", display_handling: { severity: "info", behavior: "sticky" } })).toEqual({ message: "x" });
		expect(readBackendMessage({ user_message: "x", display_handling: { severity: "info" } })).toEqual({ message: "x" });
		expect(readBackendMessage({ user_message: "x", display_handling: "error" })).toEqual({ message: "x" });
	});

	it("reads the display hint also next to a camelCase message", () => {
		expect(readBackendMessage({ userMessage: "x", display_handling: { severity: "info", behavior: "transient" } })).toEqual({
			message: "x",
			display: { severity: "info", behavior: "transient" },
		});
	});

	it("takes the code only as a non-empty string", () => {
		expect(readBackendMessage({ user_message: "x", code: "" })).toEqual({ message: "x" });
		expect(readBackendMessage({ user_message: "x", code: 5 })).toEqual({ message: "x" });
	});

	it("omits empty details and finds nothing without a message", () => {
		expect(readBackendMessage({ user_message: "x", detailed_message: "" })).toEqual({ message: "x" });
		expect(readBackendMessage({ user_message: "", userMessage: "camel" })).toEqual({ message: "camel" });
		expect(readBackendMessage({ code: "a" })).toBeUndefined();
		expect(readBackendMessage(null)).toBeUndefined();
		expect(readBackendMessage("text")).toBeUndefined();
	});

	it("reads a plugin endpoint error through backendMessageOf", () => {
		const error = { status: 500, data: { user_message: "Failed", display_handling: { severity: "error", behavior: "permanent" } } };

		expect(backendMessageOf(error)).toEqual({ message: "Failed", display: { severity: "error", behavior: "permanent" } });
	});
});

describe("requestErrorCode", () => {
	it("reads the code of an error answer with a user message", () => {
		expect(requestErrorCode({ status: 400, data: { user_message: "Falsch", code: "analysis_not_of_patient" } })).toBe("analysis_not_of_patient");
	});

	it("finds no code without code, without user message, without data or for other values", () => {
		expect(requestErrorCode({ status: 400, data: { user_message: "Falsch" } })).toBeUndefined();
		expect(requestErrorCode({ status: 400, data: { code: "x" } })).toBeUndefined();
		expect(requestErrorCode({ status: 400 })).toBeUndefined();
		expect(requestErrorCode(new Error("x"))).toBeUndefined();
		expect(requestErrorCode(undefined)).toBeUndefined();
		expect(requestErrorCode("text")).toBeUndefined();
	});
});
