import { describe, expect, it } from "vitest";
import { newEnumOption, newField, newForm, newTemplate } from "../../../../../../src/plugins/process-builder/model/createTemplate";

const uuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/;

describe("newTemplate", () => {
	it("has an empty name and one empty main form", () => {
		const template = newTemplate();

		expect(template.process_name).toBe("");
		expect(template.process_id).toMatch(uuid);
		expect(template.forms).toHaveLength(1);
		expect(template.forms[0]).toMatchObject({ form_label: "", form_position: 0, active: true, form_fields: [] });
	});

	it("gives every template its own ids", () => {
		expect(newTemplate().process_id).not.toBe(newTemplate().process_id);
		expect(newForm().form_id).not.toBe(newForm().form_id);
	});

	it("sets neither created_at nor changed_at", () => {
		const template = newTemplate();

		expect(template).not.toHaveProperty("created_at");
		expect(template).not.toHaveProperty("changed_at");
		expect(template.forms[0]).not.toHaveProperty("created_at");
	});
});

describe("newField", () => {
	it.each(["str", "integer", "float", "date", "datetime", "enum", "bool"] as const)("creates an active, empty field of type %s without a subform", (type) => {
		const field = newField(type);

		expect(field).toMatchObject({ field_type: type, field_label: "", active: true, field_options: [], enum_options: [], child_forms: [] });
		expect(field.field_id).toMatch(uuid);
	});

	it("creates a subform field with an empty subform right away, labelled like the field", () => {
		const field = newField("form", "Medikation");

		expect(field.child_forms).toHaveLength(1);
		expect(field.child_forms[0]).toMatchObject({ form_label: "Medikation", active: true, form_fields: [] });
		expect(field.child_forms[0]!.form_id).toMatch(uuid);
	});
});

describe("newEnumOption", () => {
	it("creates an active option with the text", () => {
		expect(newEnumOption("Ja")).toMatchObject({ option: "Ja", active: true });
		expect(newEnumOption("Ja").id).toMatch(uuid);
	});
});
