import { describe, expect, it, vi } from "vitest";
import { banners, createBanners, useBanners } from "../../../../../src/core";

describe("createBanners: list and handle", () => {
	it("lists the banners in the order in which they were shown, each with its request", () => {
		const list = createBanners();

		list.show({ message: "eins" });
		list.show({ message: "zwei", severity: "warning", title: "Achtung" });

		const shown = list.getSnapshot();
		expect(shown.map(({ request }) => request.message)).toEqual(["eins", "zwei"]);
		expect(shown[1]!.request).toMatchObject({ severity: "warning", title: "Achtung" });
	});

	it("gives every banner its own id", () => {
		const list = createBanners();

		list.show({ message: "eins" });
		list.show({ message: "zwei" });

		const [first, second] = list.getSnapshot();
		expect(first!.id).not.toBe(second!.id);
	});

	it("returns the same list as long as nothing changes, so that the display does not render again for nothing", () => {
		const list = createBanners();
		list.show({ message: "eins" });

		expect(list.getSnapshot()).toBe(list.getSnapshot());
	});

	it("starts with no banner", () => {
		expect(createBanners().getSnapshot()).toEqual([]);
	});

	it("tells the subscribers about each change, and no more after they unsubscribe", () => {
		const list = createBanners();
		const listener = vi.fn();
		const unsubscribe = list.subscribe(listener);

		const handle = list.show({ message: "eins" });
		handle.update({ message: "zwei" });
		handle.close();
		expect(listener).toHaveBeenCalledTimes(3);

		unsubscribe();
		list.show({ message: "drei" });
		expect(listener).toHaveBeenCalledTimes(3);
	});

	it("changes only the fields named in `update`, and gives a new list", () => {
		const list = createBanners();
		const handle = list.show({ message: "alt", severity: "info", title: "Titel" });
		const before = list.getSnapshot();

		handle.update({ message: { key: "x.y", params: { count: 2 } }, severity: "error" });

		const [shown] = list.getSnapshot();
		expect(shown!.request).toEqual({ message: { key: "x.y", params: { count: 2 } }, severity: "error", title: "Titel" });
		expect(shown!.id).toBe(before[0]!.id);
		expect(list.getSnapshot()).not.toBe(before);
	});

	it("removes only its own banner on `close`, which may be called more than once and tells the subscribers once", () => {
		const list = createBanners();
		const first = list.show({ message: "eins" });
		list.show({ message: "zwei" });
		const listener = vi.fn();
		list.subscribe(listener);

		first.close();
		first.close();

		expect(list.getSnapshot().map(({ request }) => request.message)).toEqual(["zwei"]);
		expect(listener).toHaveBeenCalledTimes(1);
	});

	it("ignores `update` after the banner was closed, and tells nobody", () => {
		const list = createBanners();
		const handle = list.show({ message: "eins" });
		handle.close();
		const listener = vi.fn();
		list.subscribe(listener);

		handle.update({ message: "zwei" });

		expect(list.getSnapshot()).toEqual([]);
		expect(listener).not.toHaveBeenCalled();
	});

	it("lets a handle change only its own banner", () => {
		const list = createBanners();
		const first = list.show({ message: "eins" });
		list.show({ message: "zwei" });

		first.update({ message: "geändert" });

		expect(list.getSnapshot().map(({ request }) => request.message)).toEqual(["geändert", "zwei"]);
	});

	it("gives a handle in the list that works like the one `show` returned", () => {
		const list = createBanners();
		list.show({ message: "eins" });

		list.getSnapshot()[0]!.handle.close();

		expect(list.getSnapshot()).toEqual([]);
	});

	it("keeps independent lists apart", () => {
		const one = createBanners();
		const two = createBanners();

		one.show({ message: "eins" });

		expect(two.getSnapshot()).toEqual([]);
	});
});

describe("useBanners", () => {
	it("gives the central object `banners`, as `useModals` does for the dialogs", () => {
		expect(useBanners()).toBe(banners);
	});
});
