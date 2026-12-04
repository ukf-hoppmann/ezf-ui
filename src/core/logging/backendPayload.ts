import type { LogEntry } from "./types";

function isRecord(value: unknown): value is Record<string, unknown> {
	return typeof value === "object" && value !== null && !Array.isArray(value);
}

/**
 * Brings a converted `error` into the form of the backend: `name`, `message`,
 * `stack`, `cause` (the same form again). Anything that is no error becomes
 * `NonError` with the value as text. Missing parts are left out.
 */
function toBackendError(converted: unknown): Record<string, unknown> {
	if (!isRecord(converted) || typeof converted.name !== "string" || !("message" in converted)) {
		return { name: "NonError", message: typeof converted === "string" ? converted : JSON.stringify(converted) ?? String(converted) };
	}
	const result: Record<string, unknown> = { name: converted.name, message: converted.message };
	if (converted.stack !== undefined) result.stack = converted.stack;
	if (converted.cause !== undefined) result.cause = toBackendError(converted.cause);
	return result;
}

/**
 * The body of one request to `persistLogFromUi`, in the existing format
 * `LogFromUx` of the backend: `{ logLevel, element, action?, message?,
 * logObject: { id, error?, data? } }`. Without an element the origin takes its
 * place. `time`, `origin`, `route` and `userMessage` stay local. `error` and
 * `data` are converted with `toLoggable` of the logging, so that its limits
 * apply. Empty fields are left out.
 */
export function toBackendPayload(entry: LogEntry, toLoggable: (value: unknown) => unknown): Record<string, unknown> {
	const logObject: Record<string, unknown> = { id: entry.id };
	if (entry.error !== undefined) logObject.error = toBackendError(toLoggable(entry.error));
	if (entry.data !== undefined) {
		const data = toLoggable(entry.data);
		if (data !== undefined) logObject.data = data;
	}

	const payload: Record<string, unknown> = {
		logLevel: entry.level,
		element: entry.element ? entry.element : entry.origin,
	};
	if (entry.action) payload.action = entry.action;
	if (entry.message) payload.message = entry.message;
	payload.logObject = logObject;
	return payload;
}
