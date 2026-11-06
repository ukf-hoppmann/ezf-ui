/** What the backend tells the user about an error: its user message and, if sent, the technical detail. */
export interface BackendMessage {
	message: string;
	details?: string;
}

function isRecord(value: unknown): value is Record<string, unknown> {
	return typeof value === "object" && value !== null;
}

/**
 * The backend's message in the body of an error answer (400, 403 …), if there
 * is one. Only errors without `kind` count: `unauthorized` and `unreachable`
 * are failures on the way, whatever their body says (rule 4 of the core
 * scope). A thrown value that is no request error has no message.
 */
export function backendMessageOf(error: unknown): BackendMessage | undefined {
	if (!isRecord(error) || !("status" in error) || error.kind !== undefined) return undefined;
	const { data } = error;
	if (!isRecord(data) || typeof data.userMessage !== "string" || data.userMessage === "") return undefined;
	return typeof data.detailedMessage === "string" && data.detailedMessage !== ""
		? { message: data.userMessage, details: data.detailedMessage }
		: { message: data.userMessage };
}
