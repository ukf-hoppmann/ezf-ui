import { describe, expect, it } from "vitest";
import { checkActions } from "../../../../../src/core/plugins/checkActions";

const icon = () => null;
const action = (extra: Record<string, unknown> = {}) => ({ slot: "patient.row-actions", name: "open", title: "action.open", icon, ...extra });
const sidebar = (name: string) => ({ slot: "core.main", name, title: "t", icon, layout: { sidebar: true } });
const page = (name: string) => ({ slot: "core.main", name, title: "t", icon, page: async () => ({ default: () => null }) });

describe("checkActions: valid", () => {
	it("accepts a plugin without slots and actions", () => {
		expect(checkActions({})).toEqual([]);
	});

	it("accepts slots and actions, a memo icon, extra fields and a declared feature", () => {
		const memo = { $$typeof: Symbol.for("react.memo") };
		expect(
			checkActions(
				{
					actionSlots: ["row-actions", "bulk"],
					actions: [action({ feature: "processes", target: { x: 1 }, primary: true }), action({ name: "other", icon: memo })],
					contributions: [page("overview")],
				},
				["processes"],
			),
		).toEqual([]);
	});

	it("accepts the same name in different slots, and a slot name equal to a main route with a page", () => {
		expect(
			checkActions({
				actionSlots: ["overview"],
				actions: [action(), action({ slot: "visit.row-actions" })],
				contributions: [page("overview")],
			}),
		).toEqual([]);
	});
});

describe("checkActions: actionSlots", () => {
	it.each([
		["no list", "x", "`actionSlots` is no list"],
		["an entry is no string", [1], "action slot #0 is no string"],
		["an entry is not kebab-case", ["Row_Actions"], "action slot 'Row_Actions' is not kebab-case"],
		["an entry is empty", [""], "action slot '' is not kebab-case"],
		["a name is listed twice", ["a", "a"], "action slot 'a' is listed twice"],
	])("reports %s", (_name, actionSlots, expected) => {
		expect(checkActions({ actionSlots })).toEqual([expected]);
	});

	it("reports a name that is also a main route with a sidebar", () => {
		expect(checkActions({ actionSlots: ["hub"], contributions: [sidebar("hub")] })).toEqual([
			"action slot 'hub' is also the name of a main route with a sidebar",
		]);
	});
});

describe("checkActions: actions", () => {
	it.each([
		["no list", "x", "`actions` is no list"],
		["an entry is no object", ["x"], "action #0 is no object"],
	])("reports %s", (_name, actions, expected) => {
		expect(checkActions({ actions })).toEqual([expected]);
	});

	it.each([
		["slot without a dot", { slot: "rowactions" }, "action 'open': the slot 'rowactions' is not of the form <owner id>.<name>"],
		["slot no string", { slot: 7 }, "action 'open': the slot '7' is not of the form <owner id>.<name>"],
		["slot part not kebab-case", { slot: "Patient.row" }, "action 'open': the slot 'Patient.row' is not of the form <owner id>.<name>"],
		["slot with three parts", { slot: "a.b.c" }, "action 'open': the slot 'a.b.c' is not of the form <owner id>.<name>"],
		["name missing", { name: undefined }, "action #0: `name` is missing"],
		["name not kebab-case", { name: "Open_It" }, "action 'Open_It': `name` is not kebab-case"],
		["title empty", { title: "" }, "action 'open': `title` is missing"],
		["icon missing", { icon: undefined }, "action 'open': `icon` is no component"],
		["feature not kebab-case", { feature: "Proc_X" }, "action 'open': `feature` is not a kebab-case name"],
		["feature not declared", { feature: "processes" }, "action 'open': the feature 'processes' is not declared in plugin.json"],
	])("reports %s", (_name, extra, expected) => {
		expect(checkActions({ actions: [action(extra)] })).toEqual([expected]);
	});

	it("reports a name used twice in the same slot", () => {
		expect(checkActions({ actions: [action(), action()] })).toEqual(["action 'open': the name is used twice in 'patient.row-actions'"]);
	});
});
