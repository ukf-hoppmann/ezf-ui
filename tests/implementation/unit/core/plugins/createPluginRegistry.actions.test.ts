import { describe, expect, it } from "vitest";
import type { PluginSelection } from "../../../../../src/core/config/types";
import { initI18n } from "../../../../../src/core/i18n/initI18n";
import { createLogging } from "../../../../../src/core/logging/createLogging";
import { MemorySink } from "../../../../../src/core/logging/MemorySink";
import { createPluginRegistry } from "../../../../../src/core/plugins/createPluginRegistry";
import type { ActionContribution, PluginCatalogue } from "../../../../../src/core/plugins/types";

const i18n = { de: {}, en: {}, fr: {} };
const icon = () => null;

function action(slot: string, name: string, extra: Record<string, unknown> = {}): ActionContribution & Record<string, unknown> {
	return { slot, name, title: `a.${name}`, icon, ...extra };
}

interface PluginOptions {
	requires?: string[];
	features?: string[];
	actionSlots?: string[];
	actions?: (ActionContribution & Record<string, unknown>)[];
}

function plugin({ requires = [], features, actionSlots, actions }: PluginOptions) {
	return {
		manifest: { requires, ...(features ? { features } : {}) },
		load: async () => ({ plugin: { i18n, actionSlots, actions } }),
	};
}

function enabled(...ids: string[]): PluginSelection {
	return { plugins: Object.fromEntries(ids.map((id) => [id, { enabled: true }])) };
}

async function setup(config: PluginSelection, catalogue: PluginCatalogue) {
	const logging = createLogging();
	logging.addSink(new MemorySink(), { level: "debug" });
	const registry = await createPluginRegistry({ config, catalogue, i18n: await initI18n({ lng: "en" }), logger: logging.forOrigin("core") });
	const statusOf = (id: string) => registry.statuses().find((status) => status.id === id);
	const names = (slot: string) => registry.actions(slot).map(({ ownerId, action: { name } }) => `${ownerId}/${name}`);
	return { registry, statusOf, names };
}

const owner = (extra: PluginOptions = {}) => plugin({ actionSlots: ["row-actions"], ...extra });

describe("createPluginRegistry: actions, check of the slot", () => {
	it("activates a plugin that contributes to a slot of a plugin it requires", async () => {
		const catalogue = { patient: owner(), process: plugin({ requires: ["patient"], actions: [action("patient.row-actions", "open")] }) };
		const { statusOf, registry } = await setup(enabled("patient", "process"), catalogue);

		expect(statusOf("process")).toEqual({ id: "process", status: "active" });
		expect(registry.actions("patient.row-actions")).toEqual([
			{ ownerId: "process", action: { slot: "patient.row-actions", name: "open", title: "a.open", icon } },
		]);
	});

	it("activates an owner that contributes to its own slot", async () => {
		const catalogue = { patient: owner({ actions: [action("patient.row-actions", "edit")] }) };
		const { statusOf, names } = await setup(enabled("patient"), catalogue);

		expect(statusOf("patient")).toEqual({ id: "patient", status: "active" });
		expect(names("patient.row-actions")).toEqual(["patient/edit"]);
	});

	it("passes extra fields through", async () => {
		const catalogue = { patient: owner({ actions: [action("patient.row-actions", "edit", { primary: true })] }) };
		const { registry } = await setup(enabled("patient"), catalogue);

		expect(registry.actions("patient.row-actions")[0]!.action).toMatchObject({ primary: true });
	});

	it("fails a plugin that contributes to a slot that nobody offers (unknown owner)", async () => {
		const catalogue = { process: plugin({ actions: [action("patient.row-actions", "open")] }) };
		const { statusOf } = await setup(enabled("process"), catalogue);

		expect(statusOf("process")).toMatchObject({ status: "failed", code: "contribution-invalid" });
		expect(statusOf("process")!.message).toContain("action 'open'");
		expect(statusOf("process")!.message).toContain("'patient' of the slot 'patient.row-actions' is not required");
	});

	it("fails a plugin whose owner is not in its requires, although the owner offers the slot", async () => {
		const catalogue = { patient: owner(), process: plugin({ actions: [action("patient.row-actions", "open")] }) };
		const { statusOf } = await setup(enabled("patient", "process"), catalogue);

		expect(statusOf("process")).toMatchObject({ status: "failed", code: "contribution-invalid" });
		expect(statusOf("process")!.message).toContain("is not required");
	});

	it("fails a plugin that contributes to a slot the owner does not offer", async () => {
		const catalogue = { patient: owner(), process: plugin({ requires: ["patient"], actions: [action("patient.other", "open")] }) };
		const { statusOf } = await setup(enabled("patient", "process"), catalogue);

		expect(statusOf("process")).toMatchObject({ status: "failed", code: "contribution-invalid" });
		expect(statusOf("process")!.message).toContain("'patient' does not offer the slot 'patient.other'");
	});

	it("fails an owner that contributes to a slot it does not offer itself", async () => {
		const catalogue = { patient: plugin({ actions: [action("patient.row-actions", "edit")] }) };
		const { statusOf } = await setup(enabled("patient"), catalogue);

		expect(statusOf("patient")).toMatchObject({ status: "failed", code: "contribution-invalid" });
	});

	it("does not accept a slot of the core", async () => {
		const catalogue = { process: plugin({ actions: [action("core.main", "open")] }) };
		const { statusOf } = await setup(enabled("process"), catalogue);

		expect(statusOf("process")).toMatchObject({ status: "failed", code: "contribution-invalid" });
	});

	it("returns no actions for an unknown slot", async () => {
		const { registry } = await setup(enabled("patient"), { patient: owner() });

		expect(registry.actions("patient.row-actions")).toEqual([]);
		expect(registry.actions("nobody.slot")).toEqual([]);
	});
});

describe("createPluginRegistry: actions, features and activation", () => {
	const catalogue = () => ({
		patient: owner(),
		process: plugin({
			requires: ["patient"],
			features: ["processes", "other"],
			actions: [action("patient.row-actions", "open", { feature: "processes" }), action("patient.row-actions", "plain")],
		}),
	});

	it("leaves out an action of an inactive feature, the plugin stays active", async () => {
		const { statusOf, names } = await setup({ plugins: { patient: { enabled: true }, process: { enabled: true, features: { processes: false, other: true } } } }, catalogue());

		expect(statusOf("process")).toEqual({ id: "process", status: "active" });
		expect(names("patient.row-actions")).toEqual(["process/plain"]);
	});

	it("keeps an action of an active feature", async () => {
		const { names } = await setup({ plugins: { patient: { enabled: true }, process: { enabled: true, features: { processes: true } } } }, catalogue());

		expect(names("patient.row-actions")).toEqual(["process/open", "process/plain"]);
	});

	it("has no actions of a contributor whose owner is off: the contributor is blocked", async () => {
		const config: PluginSelection = { plugins: { patient: { enabled: false }, process: { enabled: true, features: { processes: true } } } };
		const { statusOf, names } = await setup(config, catalogue());

		expect(statusOf("process")).toMatchObject({ status: "blocked" });
		expect(names("patient.row-actions")).toEqual([]);
	});

	it("checks the slot of an action whose feature is off all the same", async () => {
		const catalogue = { process: plugin({ features: ["x"], actions: [action("patient.row-actions", "open", { feature: "x" })] }) };
		const { statusOf } = await setup(enabled("process"), catalogue);

		expect(statusOf("process")).toMatchObject({ status: "failed", code: "contribution-invalid" });
	});
});

describe("createPluginRegistry: actions, order", () => {
	it("lists first the owner, then the others by id, each in definition order", async () => {
		const slot = "patient.row-actions";
		const catalogue = {
			patient: owner({ actions: [action(slot, "edit"), action(slot, "view")] }),
			zeta: plugin({ requires: ["patient"], actions: [action(slot, "z1")] }),
			alpha: plugin({ requires: ["patient"], actions: [action(slot, "a2"), action(slot, "a1")] }),
		};
		const { names } = await setup(enabled("zeta", "patient", "alpha"), catalogue);

		expect(names(slot)).toEqual(["patient/edit", "patient/view", "alpha/a2", "alpha/a1", "zeta/z1"]);
	});

	it("keeps actions of different slots apart", async () => {
		const catalogue = {
			patient: plugin({ actionSlots: ["a", "b"], actions: [action("patient.a", "one"), action("patient.b", "two")] }),
		};
		const { names } = await setup(enabled("patient"), catalogue);

		expect(names("patient.a")).toEqual(["patient/one"]);
		expect(names("patient.b")).toEqual(["patient/two"]);
	});

	it("returns a frozen list, the same one for repeated calls", async () => {
		const catalogue = { patient: owner({ actions: [action("patient.row-actions", "edit")] }) };
		const { registry } = await setup(enabled("patient"), catalogue);

		const first = registry.actions("patient.row-actions");
		expect(Object.isFrozen(first)).toBe(true);
		expect(registry.actions("patient.row-actions")).toBe(first);
	});
});
