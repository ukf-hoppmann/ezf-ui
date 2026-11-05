import Ajv, { type ErrorObject } from "ajv";
import type { SettingsSchema } from "./types";

// Collects every violation; `useDefaults` writes the defaults of the schema into the checked copy.
const ajv = new Ajv({ allErrors: true, useDefaults: true });

export type SettingsResult = { ok: true; settings: Readonly<Record<string, unknown>> } | { ok: false; message: string };

function describe({ instancePath, message, params }: ErrorObject): string {
	// Name the unknown setting, otherwise the message says only "additional properties".
	const extra = "additionalProperty" in params ? `: ${String(params.additionalProperty)}` : "";
	return `${instancePath === "" ? "/" : instancePath}: ${message ?? "is invalid"}${extra}`;
}

/**
 * Checks the settings schema a plugin declares: it must be a valid JSON schema
 * that describes an object. Returns the problem, or `undefined` if the schema is fine.
 */
export function checkSettingsSchema(schema: unknown): string | undefined {
	if (typeof schema !== "object" || schema === null || Array.isArray(schema)) return "`settingsSchema` is no object";
	if ((schema as { type?: unknown }).type !== "object") return "`settingsSchema` must describe an object (`type: \"object\"`)";
	try {
		ajv.compile(schema);
	} catch (error) {
		return `\`settingsSchema\` is not a valid JSON schema: ${error instanceof Error ? error.message : String(error)}`;
	}
	return undefined;
}

/**
 * Checks the settings from `plugins.<id>.settings` against the schema of the
 * plugin's definition and fills in its defaults (architecture rule plugins 3.2). The raw
 * settings are not changed. Without a schema a plugin has no settings: the
 * result is empty. Invalid settings are returned as a result, not thrown: they
 * disable only their plugin.
 */
export function resolveSettings(schema: SettingsSchema | undefined, raw: Record<string, unknown> | undefined): SettingsResult {
	if (!schema) return { ok: true, settings: Object.freeze({}) };
	const settings = structuredClone(raw ?? {});
	const validate = ajv.compile(schema);
	if (validate(settings)) return { ok: true, settings: Object.freeze(settings as Record<string, unknown>) };
	return { ok: false, message: (validate.errors ?? []).map(describe).join("; ") };
}
