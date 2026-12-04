import Ajv from "ajv";
import schema from "../../src/app/logging/backendLogEntry.schema.json";

const validate = new Ajv({ allErrors: true }).compile(schema);

/** Problems of a request body against the format of `persistLogFromUi`; empty if it fits. */
export function backendLogProblems(body: unknown): string[] {
	if (validate(body)) return [];
	return (validate.errors ?? []).map(({ instancePath, message }) => `${instancePath === "" ? "/" : instancePath}: ${message ?? "is invalid"}`);
}

/** The parsed body of a request a fake `fetch` received. */
export function bodyOf(init: RequestInit): unknown {
	return JSON.parse(String(init.body));
}
