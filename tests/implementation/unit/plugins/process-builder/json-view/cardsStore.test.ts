import { describe, expect, it, vi } from "vitest";
import { CardBit, CardsStore } from "../../../../../../src/plugins/process-builder/json-view/cardsStore";

const has = (store: CardsStore, anchor: string, bit: number) => (store.getMask(anchor) & bit) !== 0;

describe("CardsStore", () => {
	it("starts with the given forms open, all cards shown, and no details or raw data open", () => {
		const store = new CardsStore(["form:A"]);

		expect(has(store, "form:A", CardBit.open)).toBe(true);
		expect(has(store, "form:B", CardBit.open)).toBe(false);
		expect(has(store, "field:a1", CardBit.visible)).toBe(true);
		expect(has(store, "field:a1", CardBit.details)).toBe(false);
		expect(has(store, "field:a1", CardBit.raw)).toBe(false);
		expect(has(store, "field:a1", CardBit.showRemoved)).toBe(true);
	});

	it("tells only the card that changed", () => {
		const store = new CardsStore([]);
		const a = vi.fn();
		const b = vi.fn();
		store.subscribe("field:a1", a);
		store.subscribe("field:b1", b);

		store.toggleDetails("field:a1");

		expect(a).toHaveBeenCalledTimes(1);
		expect(b).not.toHaveBeenCalled();
		expect(has(store, "field:a1", CardBit.details)).toBe(true);
		store.toggleRaw("field:b1");
		expect(b).toHaveBeenCalledTimes(1);
		expect(a).toHaveBeenCalledTimes(1);
		store.toggleForm("form:A");
		expect(a).toHaveBeenCalledTimes(1);
		expect(b).toHaveBeenCalledTimes(1);
	});

	it("does not tell a card whose state stays the same, and not one that was unsubscribed", () => {
		const store = new CardsStore([]);
		const a = vi.fn();
		const stop = store.subscribe("field:a1", a);

		store.setDetails(new Set(["field:other"]));
		expect(a).not.toHaveBeenCalled();
		stop();
		store.toggleDetails("field:a1");
		expect(a).not.toHaveBeenCalled();
	});

	it("opens, closes and replaces the sets", () => {
		const store = new CardsStore(["form:A", "form:B"]);

		store.toggleForm("form:A");
		expect(has(store, "form:A", CardBit.open)).toBe(false);
		store.addOpenForms(["form:A", "form:C"]);
		expect(has(store, "form:A", CardBit.open)).toBe(true);
		expect(has(store, "form:C", CardBit.open)).toBe(true);
		store.setOpenForms(new Set());
		expect(has(store, "form:B", CardBit.open)).toBe(false);
		store.setDetails(new Set(["x", "y"]));
		expect([...store.details]).toEqual(["x", "y"]);
		expect([...store.openForms]).toEqual([]);
	});

	it("applies a search: cards that stay, forms that open, and tells only those that change", () => {
		const store = new CardsStore([]);
		const stays = vi.fn();
		const goes = vi.fn();
		const same = vi.fn();
		store.subscribe("field:hit", stays);
		store.subscribe("field:miss", goes);
		store.subscribe("form:A", same);
		store.setSearch({ visible: new Set(["field:hit", "form:A"]), matches: 1, openForms: new Set(["form:A"]) });

		expect(has(store, "field:hit", CardBit.visible)).toBe(true);
		expect(has(store, "field:miss", CardBit.visible)).toBe(false);
		expect(has(store, "form:A", CardBit.open)).toBe(true); // opened by the search
		expect(goes).toHaveBeenCalledTimes(1);
		expect(stays).not.toHaveBeenCalled(); // it was shown before and is now
		expect(same).toHaveBeenCalledTimes(1); // it got open

		store.setSearch(undefined);
		expect(has(store, "field:miss", CardBit.visible)).toBe(true);
		expect(has(store, "form:A", CardBit.open)).toBe(false);
	});

	it("tells everybody who listens to all changes, with a new version", () => {
		const store = new CardsStore([]);
		const all = vi.fn();
		const stop = store.subscribeAll(all);
		const before = store.getVersion();

		store.toggleDetails("x");
		store.setShowRemoved(false);

		expect(all).toHaveBeenCalledTimes(2);
		expect(store.getVersion()).toBe(before + 2);
		expect(has(store, "x", CardBit.showRemoved)).toBe(false);
		stop();
		store.toggleDetails("x");
		expect(all).toHaveBeenCalledTimes(2);
	});
});
