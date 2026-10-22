import { describe, expect, it } from "vitest";
import { formatProcessDate, sortNewestFirst } from "../../../../../src/plugins/process-manager/processes";
import type { Process } from "../../../../../src/plugins/process-manager/types";

const process = (id: string, created_at: string): Process => ({
	process_id: "template-1",
	process_name: "Aufnahme",
	process_value_id: id,
	current_step: 1,
	changed_at: created_at,
	created_at,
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
