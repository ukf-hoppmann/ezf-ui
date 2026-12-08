import { describe, expect, it } from "vitest";
import { linkWithSelection, readSelectionParameters, resolveProcessSelection } from "../../../../../src/plugins/process-manager/tree/processSelection";
import type { Process } from "../../../../../src/plugins/process-manager/types";

const saved = (id: string, created_at: string): Process => ({
	process_id: "template-1",
	process_name: "Aufnahme",
	process_value_id: id,
	current_step: 1,
	changed_at: created_at,
	created_at,
});
const template = (id: string): Process => ({ process_id: id, process_name: `Vorlage ${id}`, current_step: 1, changed_at: "", created_at: "" });

const newest = saved("p-new", "2026-10-12 14:03:00");
const older = saved("p-old", "2026-01-01 08:00:00");
/** The processes as the API gives them: the newest first. */
const processes = [newest, older];
const templates = [template("t-1"), template("t-2")];

const read = (query: string) => readSelectionParameters(new URLSearchParams(query));

describe("readSelectionParameters", () => {
	it("reads process and template", () => {
		expect(read("piz=1&processValue=p-old")).toEqual({ process: "p-old" });
		expect(read("processValue=new&processTemplate=t-1")).toEqual({ process: "new", template: "t-1" });
	});

	it("ignores template without processValue=new", () => {
		expect(read("processValue=p-old&processTemplate=t-1")).toEqual({ process: "p-old" });
		expect(read("processTemplate=t-1")).toEqual({});
	});

	it("treats empty values as missing", () => {
		expect(read("processValue=&processTemplate=")).toEqual({});
		expect(read("processValue=p-old&form=")).toEqual({ process: "p-old" });
	});

	it("reads the form, with a saved and with a new process", () => {
		expect(read("processValue=p-old&form=f-1")).toEqual({ process: "p-old", form: "f-1" });
		expect(read("processValue=new&processTemplate=t-1&form=f-1")).toEqual({ process: "new", template: "t-1", form: "f-1" });
	});

	it("ignores a form without process", () => {
		expect(read("form=f-1")).toEqual({});
	});
});

describe("resolveProcessSelection", () => {
	it("chooses the newest process without process in the address", () => {
		expect(resolveProcessSelection({}, processes, templates)).toEqual({ status: "existing", process: newest });
	});

	it("chooses the process of the address", () => {
		expect(resolveProcessSelection({ process: "p-old" }, processes, undefined)).toEqual({ status: "existing", process: older });
	});

	it("is empty when the patient has no processes", () => {
		expect(resolveProcessSelection({}, [], templates)).toEqual({ status: "empty" });
	});

	it("reports a process of the address that the patient does not have", () => {
		expect(resolveProcessSelection({ process: "p-gone" }, processes, templates)).toEqual({ status: "unknownProcess", processValueId: "p-gone" });
	});

	it("is a new process from the template of the address, also when the patient has no processes", () => {
		expect(resolveProcessSelection({ process: "new", template: "t-2" }, [], templates)).toEqual({ status: "new", template: templates[1] });
	});

	it("reports an unknown or missing template of a new process", () => {
		expect(resolveProcessSelection({ process: "new", template: "t-9" }, processes, templates)).toEqual({ status: "unknownTemplate", templateId: "t-9" });
		expect(resolveProcessSelection({ process: "new" }, processes, templates)).toEqual({ status: "unknownTemplate", templateId: undefined });
	});

	it("is loading while the list it needs is not there yet", () => {
		expect(resolveProcessSelection({}, undefined, templates)).toEqual({ status: "loading" });
		expect(resolveProcessSelection({ process: "new", template: "t-1" }, processes, undefined)).toEqual({ status: "loading" });
	});
});

describe("linkWithSelection", () => {
	it("appends the process to a link with or without query", () => {
		expect(linkWithSelection("/process-manager/processes/process-manager/processes?piz=1", { process: "p-old" })).toBe("/process-manager/processes/process-manager/processes?piz=1&processValue=p-old");
		expect(linkWithSelection("/a", { process: "p-old" })).toBe("/a?processValue=p-old");
	});

	it("appends a new process as processValue=new&processTemplate=<id>", () => {
		expect(linkWithSelection("/a?piz=1", { template: "t-1" })).toBe("/a?piz=1&processValue=new&processTemplate=t-1");
	});

	it("encodes the values", () => {
		expect(linkWithSelection("/a", { process: "a&b" })).toBe("/a?processValue=a%26b");
	});

	it("appends the form after the process when one is given", () => {
		expect(linkWithSelection("/a?piz=1", { process: "p-old" }, "f-1")).toBe("/a?piz=1&processValue=p-old&form=f-1");
		expect(linkWithSelection("/a", { template: "t-1" }, "v-2")).toBe("/a?processValue=new&processTemplate=t-1&form=v-2");
	});
});
