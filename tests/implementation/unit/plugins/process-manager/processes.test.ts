import { describe, expect, it } from "vitest";
import { arrangeProcesses, formatProcessDate, sortNewestFirst, visibleProcesses } from "../../../../../src/plugins/process-manager/tree/processes";
import type { Process } from "../../../../../src/plugins/process-manager/types";

const process = (id: string, created_at: string): Process => ({
	process_id: "template-1",
	process_name: "Aufnahme",
	process_value_id: id,
	current_step: 1,
	changed_at: created_at,
	created_at,
});

describe("visibleProcesses", () => {
	const inactive = (id: string): Process => ({ ...process(id, "2026-10-01 08:00:00"), active: false });
	const list = [process("a", "2026-10-12 14:03:00"), inactive("b"), { ...process("c", "2026-10-05 09:30:00"), active: true }, inactive("d")];
	const ids = (processes: Process[]) => processes.map((entry) => entry.process_value_id);

	it("shows all processes while the inactive ones are shown", () => {
		expect(ids(visibleProcesses(list, true, undefined))).toEqual(["a", "b", "c", "d"]);
	});

	it("leaves out the inactive ones otherwise, in the same order; a process without the flag counts as active", () => {
		expect(ids(visibleProcesses(list, false, undefined))).toEqual(["a", "c"]);
	});

	it("keeps the chosen process even if it is inactive, so the card of the open process does not vanish", () => {
		expect(ids(visibleProcesses(list, false, "d"))).toEqual(["a", "c", "d"]);
	});

	it("leaves the list it got unchanged", () => {
		const before = [...list];

		visibleProcesses(list, false, "b");

		expect(list).toEqual(before);
	});
});

describe("sortNewestFirst", () => {
	it("puts the newest process first, by created_at", () => {
		const list = [process("a", "2026-10-01 08:00:00"), process("c", "2026-10-12 14:03:00"), process("b", "2026-10-05 09:30:00")];

		expect(sortNewestFirst(list).map((entry) => entry.process_value_id)).toEqual(["c", "b", "a"]);
	});

	it("leaves the list it got unchanged", () => {
		const list = [process("a", "2026-10-01 08:00:00"), process("b", "2026-10-05 09:30:00")];

		sortNewestFirst(list);

		expect(list.map((entry) => entry.process_value_id)).toEqual(["a", "b"]);
	});
});

describe("formatProcessDate", () => {
	it("shows date and time without seconds", () => {
		expect(formatProcessDate("2026-10-12 14:03:27")).toBe("2026-10-12 14:03");
	});

	it("shows an ISO time with T and fraction the same way, without converting the time zone", () => {
		expect(formatProcessDate("2026-10-12T14:03:27.123")).toBe("2026-10-12 14:03");
	});

	it("shows a text it cannot read as it is", () => {
		expect(formatProcessDate("gestern")).toBe("gestern");
	});
});

describe("arrangeProcesses", () => {
	const ofTemplate = (id: string, template: string, created_at: string): Process => ({ ...process(id, created_at), process_id: template });
	const list = [
		ofTemplate("a", "t1", "2026-10-01 08:00:00"),
		ofTemplate("b", "t2", "2026-10-05 09:30:00"),
		ofTemplate("c", "t1", "2026-10-12 14:03:00"),
		ofTemplate("d", "t2", "2026-10-03 10:00:00"),
	];
	const ids = (groups: ReturnType<typeof arrangeProcesses<Process>>) => groups.map((group) => ({ templateId: group.templateId, ids: group.processes.map((entry) => entry.process_value_id) }));

	it("by time, newest first: one group without a template", () => {
		expect(ids(arrangeProcesses(list, { order: "time", direction: "newest" }))).toEqual([{ templateId: undefined, ids: ["c", "b", "d", "a"] }]);
	});

	it("by time, oldest first", () => {
		expect(ids(arrangeProcesses(list, { order: "time", direction: "oldest" }))).toEqual([{ templateId: undefined, ids: ["a", "d", "b", "c"] }]);
	});

	it("by template, newest first: a group per template, the group with the newest process on top", () => {
		expect(ids(arrangeProcesses(list, { order: "template", direction: "newest" }))).toEqual([
			{ templateId: "t1", ids: ["c", "a"] },
			{ templateId: "t2", ids: ["b", "d"] },
		]);
	});

	it("by template, oldest first: the group with the oldest process on top", () => {
		expect(ids(arrangeProcesses(list, { order: "template", direction: "oldest" }))).toEqual([
			{ templateId: "t1", ids: ["a", "c"] },
			{ templateId: "t2", ids: ["d", "b"] },
		]);
	});

	it("gives no group for no processes", () => {
		expect(arrangeProcesses([], { order: "time", direction: "newest" })).toEqual([]);
		expect(arrangeProcesses([], { order: "template", direction: "newest" })).toEqual([]);
	});

	it("leaves the list it got unchanged", () => {
		arrangeProcesses(list, { order: "template", direction: "oldest" });

		expect(list.map((entry) => entry.process_value_id)).toEqual(["a", "b", "c", "d"]);
	});
});
