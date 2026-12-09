import type { RequestField, RequestForm, TemplateRequest } from "../model/wire";

/** The kinds of the pieces a JSON line is made of; the view colors them. */
export type JsonTokenKind = "key" | "string" | "number" | "boolean" | "null" | "punct" | "note";

export interface JsonToken {
	kind: JsonTokenKind;
	text: string;
}

export interface JsonLine {
	/** The level; shown as two spaces per level. */
	indent: number;
	tokens: JsonToken[];
	/** `form:<form_id>` or `field:<field_id>` on the line that opens the object. */
	anchor?: string;
	/** Only with `anchor`: the index of the line that closes the object. */
	end?: number;
}

export interface JsonCounts {
	forms: number;
	fields: number;
	removed: number;
}

export interface JsonView {
	/** Exactly `JSON.stringify(request, null, 2)`. */
	text: string;
	lines: JsonLine[];
	counts: JsonCounts;
}

/** The anchors that tie a line of the JSON to a form or a field. */
export const anchorOf = {
	form: (id: string) => `form:${id}`,
	field: (id: string) => `field:${id}`,
};

const key = (name: string): JsonToken => ({ kind: "key", text: JSON.stringify(name) });
const punct = (text: string): JsonToken => ({ kind: "punct", text });

function scalar(value: unknown): JsonToken {
	if (value === null || value === undefined) return { kind: "null", text: "null" };
	if (typeof value === "string") return { kind: "string", text: JSON.stringify(value) };
	if (typeof value === "number") return { kind: "number", text: JSON.stringify(value) };
	return { kind: "boolean", text: JSON.stringify(value) };
}

function anchorFor(value: object): string | undefined {
	const record = value as Record<string, unknown>;
	if (typeof record.form_id === "string" && Array.isArray(record.form_fields)) return anchorOf.form(record.form_id);
	if (typeof record.field_id === "string" && typeof record.field_type === "string") return anchorOf.field(record.field_id);
	return undefined;
}

/** Whether JSON.stringify leaves the property out. */
const isOmitted = (value: unknown) => value === undefined || typeof value === "function" || typeof value === "symbol";

/**
 * The lines of `JSON.stringify(value, null, 2)` as colored pieces. The
 * object of a form or field carries an anchor on its opening line and the
 * index of its closing line. `summarize` may give a short text for the value of
 * a key (for example how many fields a form has); the line then shows that text, as a
 * `note`, in place of the value, and the lines are no longer valid JSON.
 */
export function buildLines(value: unknown, summarize?: (key: string, value: unknown) => string | undefined): JsonLine[] {
	const lines: JsonLine[] = [];

	/** Writes `value` with `lead` (the key and colon, or nothing) in front; `comma` says another item follows. */
	const write = (value: unknown, indent: number, lead: JsonToken[], comma: boolean) => {
		const tail = comma ? [punct(",")] : [];
		if (value !== null && typeof value === "object") {
			const isArray = Array.isArray(value);
			const entries: [string | undefined, unknown][] = isArray
				? (value as unknown[]).map((item) => [undefined, item] as [undefined, unknown])
				: Object.entries(value).filter(([, item]) => !isOmitted(item));
			const [open, close] = isArray ? ["[", "]"] : ["{", "}"];
			if (entries.length === 0) {
				lines.push({ indent, tokens: [...lead, punct(open + close), ...tail] });
				return;
			}
			const first = lines.length;
			lines.push({ indent, tokens: [...lead, punct(open)] });
			entries.forEach(([name, item], index) => {
				const more = index < entries.length - 1;
				const note = name === undefined ? undefined : summarize?.(name, item);
				if (note !== undefined) lines.push({ indent: indent + 1, tokens: [key(name!), punct(": "), { kind: "note", text: note }, ...(more ? [punct(",")] : [])] });
				else write(isArray && isOmitted(item) ? null : item, indent + 1, name === undefined ? [] : [key(name), punct(": ")], more);
			});
			lines.push({ indent, tokens: [punct(close), ...tail] });
			const anchor = isArray ? undefined : anchorFor(value);
			if (anchor) {
				lines[first].anchor = anchor;
				lines[first].end = lines.length - 1;
			}
			return;
		}
		lines.push({ indent, tokens: [...lead, scalar(value), ...tail] });
	};

	write(value, 0, [], false);
	return lines;
}

function countForm(form: RequestForm, counts: JsonCounts) {
	counts.forms += 1;
	if (form.active === false) counts.removed += 1;
	for (const field of form.form_fields) {
		counts.fields += 1;
		if (field.active === false) counts.removed += 1;
		for (const child of field.child_forms ?? []) countForm(child, counts);
	}
}

/** The view of a request: its text, its lines with anchors, and the counts of all levels. */
export function buildJsonView(request: TemplateRequest): JsonView {
	const counts: JsonCounts = { forms: 0, fields: 0, removed: 0 };
	for (const process of request) for (const form of process.forms) countForm(form, counts);
	return { text: JSON.stringify(request, null, 2), lines: buildLines(request), counts };
}

/** The JSON of one form (with its fields) or one field (with its subform). */
export function elementJson(element: RequestForm | RequestField): string {
	return JSON.stringify(element, null, 2);
}
