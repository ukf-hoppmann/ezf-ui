import { describe, expect, it } from "vitest";
import { skeletonOfTemplate, templateFormsOf, type TemplateTreeAnswer } from "../../../../../src/plugins/process-manager/tree/templateTree";
import { koordinationTemplate, organoidsTemplate } from "../../../../helpers/templateTreeAnswers";

describe("skeletonOfTemplate", () => {
	it("keeps the head and the main forms with their subform fields, without fields of other types", () => {
		const tree = skeletonOfTemplate(organoidsTemplate as TemplateTreeAnswer);

		expect(tree).toMatchObject({ process_id: "92817F75-5D2A-4664-8F66-AD150476E37B", process_name: "Organoids", current_step: 1 });
		expect(tree.process_value_id).toBeUndefined();
		expect(tree.forms).toHaveLength(1);
		const [main] = tree.forms;
		expect(main).toMatchObject({ form_id: "51A8D23F-DD77-4FC7-BB6C-63C4CD612EBA", form_label: "Freeze Organoids", form_position: 0, active: true });
		expect(main!.form_value_id).toBeUndefined();
		expect(main!.form_fields!.map((field) => field.field_label)).toEqual(["Aliquots", "Another Form"]);
	});

	it("gives the subform fields no entries: the subform inside a template is not an entry", () => {
		const [main] = skeletonOfTemplate(organoidsTemplate as TemplateTreeAnswer).forms;
		const aliquots = main!.form_fields![0]!;

		expect(aliquots).toMatchObject({ field_id: "EE3B8185-C50D-4F2B-AECA-F04F0FB14941", field_type: "form", child_form_id: "B188DB8B-E737-4DC7-B521-7C726DBC7CE1", active: true });
		expect(aliquots.child_forms ?? []).toEqual([]);
		expect(aliquots.field_options!.map((option) => option.option)).toEqual(["child_formvalue_label"]);
	});

	it("puts the main forms in the order of their position and leaves out the inactive ones", () => {
		const answer = { ...koordinationTemplate, forms: [...koordinationTemplate.forms, { active: false, form_id: "f-off", form_label: "Weg", form_position: 2, form_fields: [] }] };

		const tree = skeletonOfTemplate(answer as TemplateTreeAnswer);

		expect(tree.forms.map((form) => form.form_id)).toEqual(["f-koord", "f-patho"]);
		expect(tree.forms[0]!.form_fields).toBeUndefined();
	});

	it("leaves out inactive subform fields, takes `active: null` as active, and reads `form_fields: null` as none", () => {
		const answer = {
			...organoidsTemplate,
			forms: [
				{
					...organoidsTemplate.forms[0]!,
					active: null,
					form_fields: organoidsTemplate.forms[0]!.form_fields.map((field) => (field.field_label === "Another Form" ? { ...field, active: false } : field)),
				},
				{ active: true, form_id: "f-empty", form_label: null, form_name: "P|$|Leer", form_position: 1, form_fields: null },
			],
		};

		const tree = skeletonOfTemplate(answer as TemplateTreeAnswer);

		expect(tree.forms[0]!.form_fields!.map((field) => field.field_label)).toEqual(["Aliquots"]);
		expect(tree.forms[1]).toMatchObject({ form_id: "f-empty", form_label: "P|$|Leer" });
		expect(tree.forms[1]!.form_fields).toBeUndefined();
	});
});

describe("templateFormsOf", () => {
	it("gives the active main forms by position, each with its fields as the columns of the overview need them", () => {
		const forms = templateFormsOf(koordinationTemplate as TemplateTreeAnswer);

		expect(forms.map((form) => [form.form_id, form.form_label, form.form_position])).toEqual([
			["f-koord", "Koordination", 0],
			["f-patho", "Pathologie", 1],
		]);
		const enumField = forms[0]!.form_fields!.find((field) => field.field_id === "e1")!;
		expect(enumField).toMatchObject({ field_label: "Sequenzierungsempfehlung", field_type: "enum", field_order: 1, field_value: null });
		expect(enumField.enum_options!.map((option) => option.option)).toEqual(["WGS", "Panel"]);
	});

	it("leaves out inactive forms and fills in what the backend does not deliver", () => {
		const answer = { ...koordinationTemplate, forms: [...koordinationTemplate.forms, { active: false, form_id: "f-off", form_label: "Weg", form_position: 2 }] };

		const forms = templateFormsOf(answer as TemplateTreeAnswer);

		expect(forms.map((form) => form.form_id)).toEqual(["f-koord", "f-patho"]);
		expect(forms[0]).toMatchObject({ form_name: "MTB|$|Koordination", active: true, created_at: "" });
		expect(forms[0]!.form_fields![0]).toMatchObject({ field_name: "MTB|$|Koordination|$|Diagnose", field_value: null, active: true });
	});

	it("takes `form_fields: null` as no fields", () => {
		const forms = templateFormsOf({ ...koordinationTemplate, forms: [{ active: true, form_id: "f", form_label: "F", form_name: null, form_position: 0, form_fields: null }] } as TemplateTreeAnswer);

		expect(forms[0]!.form_fields).toEqual([]);
	});
});
