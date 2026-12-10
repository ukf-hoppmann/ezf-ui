export type BackendDisplaySeverity = "info" | "warning" | "error";
export type BackendDisplayBehavior = "transient" | "dismissable" | "permanent";

/** What the backend tells the user about an error: its user message, the technical detail, and how to show it, if sent. */
export interface BackendMessage {
	message: string;
	details?: string;
	code?: string;
	display?: { severity: BackendDisplaySeverity; behavior: BackendDisplayBehavior };
}

const severities: readonly string[] = ["info", "warning", "error"];
const behaviors: readonly string[] = ["transient", "dismissable", "permanent"];

function isRecord(value: unknown): value is Record<string, unknown> {
	return typeof value === "object" && value !== null;
}

function nonEmptyText(...values: unknown[]): string | undefined {
	return values.find((value): value is string => typeof value === "string" && value !== "");
}

function readDisplay(value: unknown): BackendMessage["display"] {
	if (!isRecord(value)) return undefined;
	const { severity, behavior } = value;
	if (typeof severity !== "string" || !severities.includes(severity)) return undefined;
	if (typeof behavior !== "string" || !behaviors.includes(behavior)) return undefined;
	return { severity: severity as BackendDisplaySeverity, behavior: behavior as BackendDisplayBehavior };
}

/**
 * Reads the body of an error answer in either format: `PluginEndpointError`
 * (snake_case: `user_message`, `detailed_message`, `code`, `display_handling`)
 * or the API layer's `ApiError` (camelCase: `userMessage`, `detailedMessage`).
 * snake_case wins. No message without a non-empty user message. This is the
 * only place that reads these raw fields.
 */
export function readBackendMessage(data: unknown): BackendMessage | undefined {
	if (!isRecord(data)) return undefined;
	const message = nonEmptyText(data.user_message, data.userMessage);
	if (message === undefined) return undefined;
	const details = nonEmptyText(data.detailed_message, data.detailedMessage);
	const code = nonEmptyText(data.code);
	const display = readDisplay(data.display_handling);
	return {
		message,
		...(details !== undefined && { details }),
		...(code !== undefined && { code }),
		...(display !== undefined && { display }),
	};
}

/**
 * The backend's message in the body of an error answer (400, 403 …), if there
 * is one. Only errors without `kind` count: `unauthorized` and `unreachable`
 * are failures on the way, whatever their body says (rule 4 of the core
 * scope). A thrown value that is no request error has no message.
 */
export function backendMessageOf(error: unknown): BackendMessage | undefined {
	if (!isRecord(error) || !("status" in error) || error.kind !== undefined) return undefined;
	return readBackendMessage(error.data);
}

/**
 * The `code` of a request error that carries the backend's message, e.g.
 * `analysis_not_of_patient`; `undefined` for anything else (no `data`, no user
 * message, no code, a thrown value). Plugins use it only to tell cases apart,
 * never to build texts (rule 2.4 of `molecular-data`).
 */
export function requestErrorCode(error: unknown): string | undefined {
	if (!isRecord(error)) return undefined;
	return readBackendMessage(error.data)?.code;
}
