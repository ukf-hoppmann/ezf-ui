import { describe, expect, it } from "vitest";
import { replaceFieldValue } from "../../../../../src/plugins/process-manager/form/replaceFieldValue";
import type { Form } from "../../../../../src/plugins/process-manager/types";
import { field, form } from "../../../../helpers/processManagerForms";

const valueOf = (f: Form, id: string) => f.form_fields?.find((x) => x.field_id === id)?.field_value;

describe("replaceFieldValue", () => {
	it("returns a new form with the new value and leaves the old one unchanged", () => {
		const old = form(field("a", "str", { field_value: "alt" }), field("b", "str", { field_value: "bleibt" }));
		old.form_fields?.forEach(Object.freeze);
		Object.freeze(old.form_fields);
		Object.freeze(old);

		const result = replaceFieldValue(old, old.form_fields![0], "neu");

		expect(result).not.toBe(old);
		expect(valueOf(result, "a")).toBe("neu");
		expect(valueOf(result, "b")).toBe("bleibt");
		expect(valueOf(old, "a")).toBe("alt");
	});

	it("turns an empty input into null", () => {
		const f = form(field("a", "str", { field_value: "x" }));
		expect(valueOf(replaceFieldValue(f, f.form_fields![0], ""), "a")).toBeNull();
		expect(valueOf(replaceFieldValue(f, f.form_fields![0], null), "a")).toBeNull();
	});

	it("takes numbers and booleans over, also false and 0", () => {
		const f = form(field("n", "integer"), field("b", "bool"));
		expect(valueOf(replaceFieldValue(f, f.form_fields![0], 0), "n")).toBe(0);
		expect(valueOf(replaceFieldValue(f, f.form_fields![1], false), "b")).toBe(false);
	});

	it("rejects an input that violates the regex restriction and returns the same form", () => {
		const f = form(field("a", "str", { field_value: "12", field_regex_restriction: "^\\d*$" }));
		expect(replaceFieldValue(f, f.form_fields![0], "12a")).toBe(f);
	});

	it("takes an input over that meets the regex restriction", () => {
		const f = form(field("a", "str", { field_value: "12", field_regex_restriction: "^\\d*$" }));
		expect(valueOf(replaceFieldValue(f, f.form_fields![0], "123"), "a")).toBe("123");
	});

	it("applies the restriction to numbers as text", () => {
		const f = form(field("n", "integer", { field_regex_restriction: "^\\d{1,2}$" }));
		expect(replaceFieldValue(f, f.form_fields![0], 123)).toBe(f);
		expect(valueOf(replaceFieldValue(f, f.form_fields![0], 12), "n")).toBe(12);
	});

	it("lets an empty input through despite the restriction", () => {
		const f = form(field("a", "str", { field_value: "1", field_regex_restriction: "^\\d+$" }));
		expect(valueOf(replaceFieldValue(f, f.form_fields![0], ""), "a")).toBeNull();
	});

	it("changes nothing for an unknown field", () => {
		const f = form(field("a", "str"));
		expect(replaceFieldValue(f, field("zzz", "str"), "x")).toBe(f);
	});
});
