import { describe, expect, it } from "vitest";
import { overviewColumns, type OverviewRow } from "../../../../../src/plugins/process-manager/overview/overviewColumns";
import type { EnumOption, FieldType, Form, FormField } from "../../../../../src/plugins/process-manager/types";
import { field, form } from "../../../../helpers/processManagerForms";

const t = (key: string) => `t:${key}`;
const mainForm = (id: string, position: number, fields: FormField[], extra: Partial<Form> = {}): Form => ({ ...form(...fields), form_id: id, form_position: position, ...extra });
const columnsOf = (forms: Form[], language = "de") => overviewColumns(forms, t, language);
const row = (values: OverviewRow["values"] = {}, patient: Partial<OverviewRow["patient"]> = {}): OverviewRow => ({
	process_value_id: "pv-1",
	active: true,
	patient: { id: "id-1", first_name: "Anna", last_name: "Muster", date_of_birth: "1980-01-02", sex: "f", primary_hospital_id: "05687261", identifiers: [], ...patient },
	values,
});

describe("overviewColumns: patient columns", () => {
	const { columns, backendColumns } = columnsOf([]);

	it("starts with PIZ, first name, last name, date of birth, and sex, with texts from the translation", () => {
		expect(columns.map((column) => [column.id, column.header, column.type])).toEqual([
			["primary_hospital_id", "t:overview.columns.piz", "text"],
			["first_name", "t:overview.columns.firstName", "text"],
			["last_name", "t:overview.columns.lastName", "text"],
			["date_of_birth", "t:overview.columns.dateOfBirth", "date"],
			["sex", "t:overview.columns.sex", "choice"],
		]);
	});

	it("reads the values from the patient of the row, and needs no backend deviation", () => {
		expect(columns.map((column) => column.field)).toEqual(["patient.primary_hospital_id", "patient.first_name", "patient.last_name", "patient.date_of_birth", "patient.sex"]);
		expect(backendColumns).toEqual({});
	});

	it("shows the date of birth in the language and the sex as a word", () => {
		const dateOfBirth = columns.find((column) => column.id === "date_of_birth")!;
		const sex = columns.find((column) => column.id === "sex")!;

		expect(dateOfBirth.valueFormatter!("1980-01-02", row())).toBe(new Intl.DateTimeFormat("de").format(new Date(1980, 0, 2)));
		expect(sex.valueFormatter!("f", row())).toBe("t:overview.sex.f");
	});
});

describe("overviewColumns: field columns", () => {
	const fieldTypes: FieldType[] = ["str", "integer", "float", "date", "datetime", "enum", "bool"];
	const fields = fieldTypes.map((type, index) => field(`fld-${type}`, type, { field_label: `Label ${type}`, field_order: index }));
	const result = columnsOf([mainForm("f-1", 0, fields)]);
	const fieldColumns = result.columns.slice(5);

	it("gives each field a column after the patient columns, with the label of the field", () => {
		expect(fieldColumns.map((column) => [column.id, column.header, column.field])).toEqual(fieldTypes.map((type) => [`fld-${type}`, `Label ${type}`, `values.fld-${type}`]));
	});

	it("types the column by the type of the field", () => {
		expect(fieldColumns.map((column) => column.type)).toEqual(["text", "number", "number", "date", "date", "choice", "choice"]);
	});

	it("addresses each field column in the backend by the id of the field, with the type of the field as table", () => {
		expect(result.backendColumns).toEqual(Object.fromEntries(fieldTypes.map((type) => [`fld-${type}`, { queryType: "id", queryTable: type, queryPivot: `fld-${type}` }])));
	});
});

describe("overviewColumns: which fields", () => {
	it("takes the active forms by their position and their active fields by field_order", () => {
		const { columns } = columnsOf([
			mainForm("f-b", 1, [field("b2", "str", { field_order: 2 }), field("b1", "str", { field_order: 1 })]),
			mainForm("f-a", 0, [field("a1", "str")]),
			mainForm("f-off", 2, [field("off", "str")], { active: false }),
		]);

		expect(columns.slice(5).map((column) => column.id)).toEqual(["a1", "b1", "b2"]);
	});

	it("leaves out inactive fields and subform fields", () => {
		const { columns, backendColumns } = columnsOf([mainForm("f-1", 0, [field("keep", "str"), field("off", "str", { active: false }), field("sub", "form", { child_form_id: "f-child" })])]);

		expect(columns.slice(5).map((column) => column.id)).toEqual(["keep"]);
		expect(Object.keys(backendColumns)).toEqual(["keep"]);
	});
});

describe("overviewColumns: hidden forms", () => {
	const forms = [mainForm("f-a", 0, [field("a1", "str"), field("a2", "str", { field_order: 1 })]), mainForm("f-b", 1, [field("b1", "integer")])];

	it("leaves out all columns of a hidden form, with their backend deviations, and keeps the patient columns", () => {
		const { columns, backendColumns } = overviewColumns(forms, t, "de", new Set(["f-a"]));

		expect(columns.map((column) => column.id)).toEqual(["primary_hospital_id", "first_name", "last_name", "date_of_birth", "sex", "b1"]);
		expect(Object.keys(backendColumns)).toEqual(["b1"]);
	});

	it("shows every form when none is hidden, also with an empty set", () => {
		expect(overviewColumns(forms, t, "de").columns).toHaveLength(8);
		expect(overviewColumns(forms, t, "de", new Set()).columns).toHaveLength(8);
	});

	it("ignores the id of a form the template does not have", () => {
		expect(overviewColumns(forms, t, "de", new Set(["f-gone"])).columns).toHaveLength(8);
	});

	it("has only the patient columns when all forms are hidden", () => {
		expect(overviewColumns(forms, t, "de", new Set(["f-a", "f-b"])).columns).toHaveLength(5);
	});
});

describe("overviewColumns: how field values are shown", () => {
	const enumOptions: EnumOption[] = [{ id: "o-1", option: "Typ 1", position: 0, active: true }];
	const forms = [
		mainForm("f-1", 0, [
			field("txt", "str", { field_order: 0 }),
			field("flag", "bool", { field_order: 1 }),
			field("kind", "enum", { field_order: 2, enum_options: enumOptions }),
			field("day", "date", { field_order: 3 }),
			field("moment", "datetime", { field_order: 4 }),
			field("count", "integer", { field_order: 5 }),
		]),
	];
	const format = (id: string, value: unknown, language = "de") => columnsOf(forms, language).columns.find((column) => column.id === id)!.valueFormatter!(value, row());

	it("shows yes/no fields as the words for yes and no, and an empty value as nothing", () => {
		expect(format("flag", true)).toBe("t:form.yes");
		expect(format("flag", false)).toBe("t:form.no");
		expect(format("flag", null)).toBe("");
	});

	it("shows a choice as the text of its option, and a value that is no option as it is", () => {
		expect(format("kind", "o-1")).toBe("Typ 1");
		expect(format("kind", "o-gone")).toBe("o-gone");
	});

	it("shows dates in the language of the app, and dates with a time with the time", () => {
		expect(format("day", "2026-10-12")).toBe(new Intl.DateTimeFormat("de").format(new Date(2026, 9, 12)));
		expect(format("moment", "2026-10-12 14:03:00")).toContain("14:03");
		expect(format("moment", "2026-10-12T14:03")).toContain("14:03");
	});

	it("shows a value that is no date as it is", () => {
		expect(format("day", "gestern")).toBe("gestern");
	});

	it("leaves text and numbers to the grid", () => {
		const columns = columnsOf(forms).columns;
		expect(columns.find((column) => column.id === "txt")!.valueFormatter).toBeUndefined();
		expect(columns.find((column) => column.id === "count")!.valueFormatter).toBeUndefined();
	});
});
