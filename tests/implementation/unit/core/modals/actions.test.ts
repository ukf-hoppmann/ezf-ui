import { describe, expect, it } from "vitest";
import { checkActions, resolveActions } from "../../../../../src/core/modals/actions";
import { coreTestIds } from "../../../../../src/core/testIds";

describe("resolveActions without actions", () => {
	it("returns cancel (start, text) and confirm (end, contained)", () => {
		expect(resolveActions({})).toEqual([
			{
				id: "cancel",
				label: { key: "modals.cancel" },
				variant: "text",
				side: "start",
				closes: true,
				confirmed: false,
				testId: coreTestIds.modalCancel,
			},
			{
				id: "confirm",
				label: { key: "modals.confirm" },
				variant: "contained",
				side: "end",
				closes: true,
				confirmed: true,
				testId: coreTestIds.modalConfirm,
			},
		]);
	});

	it("takes the texts from cancelText and confirmText", () => {
		const [cancel, confirm] = resolveActions({
			cancelText: "Nein",
			confirmText: { key: "x.ok" },
		});
		expect(cancel.label).toBe("Nein");
		expect(confirm.label).toEqual({ key: "x.ok" });
	});
});

describe("resolveActions with actions", () => {
	it("fills the defaults and the test id", () => {
		const [action] = resolveActions({
			actions: [{ id: "copy", label: "Copy" }],
		});
		expect(action).toEqual({
			id: "copy",
			label: "Copy",
			variant: "text",
			side: "end",
			closes: true,
			confirmed: false,
			onClick: undefined,
			testId: "core.modal-action.copy",
		});
	});

	it("keeps given values, the order and the handler; ignores confirmText and cancelText", () => {
		const onClick = () => undefined;
		const result = resolveActions({
			confirmText: "ignored",
			actions: [
				{
					id: "a",
					label: "A",
					variant: "outlined",
					side: "start",
					closes: false,
					confirmed: true,
					onClick,
				},
				{ id: "b", label: "B", variant: "contained" },
			],
		});
		expect(result.map((a) => a.id)).toEqual(["a", "b"]);
		expect(result[0]).toMatchObject({
			variant: "outlined",
			side: "start",
			closes: false,
			confirmed: true,
			onClick,
		});
		expect(result[1]).toMatchObject({ variant: "contained", side: "end" });
	});
});

describe("checkActions", () => {
	it("accepts undefined and a valid list", () => {
		expect(() => checkActions(undefined)).not.toThrow();
		expect(() =>
			checkActions([
				{ id: "a", label: "A", closes: false },
				{ id: "b", label: "B" },
			]),
		).not.toThrow();
	});

	it("rejects an empty list", () => {
		expect(() => checkActions([])).toThrow(Error);
	});

	it("rejects a list without a closing button", () => {
		expect(() => checkActions([{ id: "a", label: "A", closes: false }])).toThrow(/clos/i);
	});

	it("rejects a duplicate id", () => {
		expect(() =>
			checkActions([
				{ id: "a", label: "A" },
				{ id: "a", label: "B" },
			]),
		).toThrow(/duplicate/i);
	});
});
