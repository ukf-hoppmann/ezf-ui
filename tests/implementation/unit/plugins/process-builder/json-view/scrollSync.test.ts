import { describe, expect, it } from "vitest";
import { topAnchor } from "../../../../../../src/plugins/process-builder/json-view/scrollSync";

const anchors = [
	{ anchor: "form:A", top: 0 },
	{ anchor: "field:a1", top: 40 },
	{ anchor: "field:a2", top: 100 },
	{ anchor: "form:B", top: 200 },
];

describe("topAnchor", () => {
	it("gives the innermost element whose upper edge is at or above scrollTop + 8", () => {
		expect(topAnchor(anchors, 0)).toBe("form:A");
		expect(topAnchor(anchors, 32)).toBe("field:a1"); // 40 <= 32 + 8
		expect(topAnchor(anchors, 31)).toBe("form:A");
		expect(topAnchor(anchors, 150)).toBe("field:a2");
		expect(topAnchor(anchors, 5000)).toBe("form:B");
	});

	it("gives nothing when no element has reached the upper edge", () => {
		expect(topAnchor([{ anchor: "x", top: 50 }], 0)).toBeUndefined();
		expect(topAnchor([], 10)).toBeUndefined();
	});
});
