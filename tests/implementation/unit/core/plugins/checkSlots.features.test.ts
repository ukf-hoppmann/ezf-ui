import { describe, expect, it } from "vitest";
import { checkSlots } from "../../../../../src/core/plugins/checkSlots";
import type { Contribution } from "../../../../../src/core/plugins/types";

const icon = () => null;
const page = async () => ({ default: () => null });

function hub(feature?: string): Contribution {
	return { slot: "core.main", name: "hub", title: "t", icon, layout: { sidebar: true }, ...(feature ? { feature } : {}) };
}

function entry(slot: string, name = "panel", feature?: string): Contribution {
	return { slot, name, title: "t", icon, page, ...(feature ? { feature } : {}) };
}

/** `addon` requires `host`; the active features are given as `plugin/feature`. */
function check(host: Contribution[], addon: Contribution[], active: string[] = []) {
	return checkSlots({
		id: "addon",
		requires: ["host"],
		contributions: addon,
		registered: new Map([["host", host]]),
		core: [],
		isActive: (plugin, feature) => active.includes(`${plugin}/${feature}`),
	});
}

describe("checkSlots: features", () => {
	it("has no problem and drops nothing when the host has no feature", () => {
		expect(check([hub()], [entry("host.hub")])).toEqual({ problems: [], dropped: [] });
	});

	it("has no problem and drops nothing when the feature of the host is active", () => {
		expect(check([hub("overview")], [entry("host.hub")], ["host/overview"])).toEqual({ problems: [], dropped: [] });
	});

	it("drops an entry whose host belongs to an inactive feature, without a problem", () => {
		const dropped = entry("host.hub");

		expect(check([hub("overview")], [dropped])).toEqual({
			problems: [],
			dropped: [{ contribution: dropped, hostId: "host", hostName: "hub", feature: "overview" }],
		});
	});

	it("reports an entry only when it would otherwise be shown, not when its own feature is off too", () => {
		expect(check([hub("overview")], [entry("host.hub", "panel", "extra")], ["addon/extra"]).dropped).toHaveLength(1);
		expect(check([hub("overview")], [entry("host.hub", "panel", "extra")]).dropped).toEqual([]);
	});

	it("still reports a slot that does not exist at the host as a problem", () => {
		const { problems, dropped } = check([hub("overview")], [entry("host.missing")]);

		expect(problems).toEqual(["contribution 'panel': the slot 'host.missing' does not exist (no main route 'missing' with a sidebar at 'host')"]);
		expect(dropped).toEqual([]);
	});

	it("still reports a host that is not required, whatever its features", () => {
		const { problems } = checkSlots({
			id: "addon",
			requires: [],
			contributions: [entry("host.hub")],
			registered: new Map([["host", [hub("overview")]]]),
			core: [],
			isActive: () => false,
		});

		expect(problems).toEqual(["contribution 'panel': the host 'host' of the slot 'host.hub' is not required"]);
	});

	it("drops an entry of the plugin itself whose own sidebar belongs to an inactive feature", () => {
		const own = entry("addon.hub", "start");
		const result = checkSlots({
			id: "addon",
			requires: [],
			contributions: [{ ...hub("overview") }, own],
			registered: new Map(),
			core: [],
			isActive: () => false,
		});

		expect(result.problems).toEqual([]);
		expect(result.dropped).toEqual([{ contribution: own, hostId: "addon", hostName: "hub", feature: "overview" }]);
	});
});
