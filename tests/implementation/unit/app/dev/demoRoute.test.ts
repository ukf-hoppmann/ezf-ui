import { describe, expect, it } from "vitest";
import { isDialogDemoRequested } from "../../../../../src/app/dev/demoRoute";

describe("isDialogDemoRequested", () => {
	it.each(["?demo=dialogs", "?lng=en&demo=dialogs", "demo=dialogs"])("accepts %j", (search) => {
		expect(isDialogDemoRequested(search)).toBe(true);
	});

	it.each(["", "?", "?demo=other", "?demo=", "?demo", "?other=dialogs", "?demo=dialogs2"])(
		"rejects %j",
		(search) => {
			expect(isDialogDemoRequested(search)).toBe(false);
		},
	);
});
