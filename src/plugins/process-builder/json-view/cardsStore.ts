import type { SearchResult } from "./cardsState";

/** The parts of the state of a card, as bits of its mask. */
export const CardBit = { details: 1, raw: 2, open: 4, visible: 8, showRemoved: 16 } as const;

/**
 * The state of all cards of the view „Karten“ in one place that tells each card
 * only about its own changes. A card listens to its anchor (`subscribe`) and
 * gets a number (`getMask`) made of `CardBit`s; it renders again only when that
 * number changes. This is what keeps a click on „Alle Formulare auf“ or a search
 * from rendering the other 300 cards again. Plain code, no React.
 */
export class CardsStore {
	/** Anchors whose details are open. */
	details: ReadonlySet<string> = new Set();
	/** Anchors whose raw data are open. */
	raw: ReadonlySet<string> = new Set();
	/** The forms that show their fields. */
	openForms: ReadonlySet<string>;
	private showRemoved = true;
	private search: SearchResult | undefined;
	private version = 0;
	private cards = new Map<string, { listeners: Set<() => void>; mask: number }>();
	private all = new Set<() => void>();

	constructor(openForms: Iterable<string>) {
		this.openForms = new Set(openForms);
	}

	/** The state of one card as bits of `CardBit`. A form that holds a hit is open while a search shows it. */
	getMask(anchor: string): number {
		return (
			(this.details.has(anchor) ? CardBit.details : 0) |
			(this.raw.has(anchor) ? CardBit.raw : 0) |
			(this.openForms.has(anchor) || this.search?.openForms.has(anchor) ? CardBit.open : 0) |
			(this.search === undefined || this.search.visible.has(anchor) ? CardBit.visible : 0) |
			(this.showRemoved ? CardBit.showRemoved : 0)
		);
	}

	/** Tells `listener` when the mask of this card changes. */
	subscribe(anchor: string, listener: () => void): () => void {
		let card = this.cards.get(anchor);
		if (!card) {
			card = { listeners: new Set(), mask: this.getMask(anchor) };
			this.cards.set(anchor, card);
		}
		card.listeners.add(listener);
		return () => {
			card.listeners.delete(listener);
			if (card.listeners.size === 0 && this.cards.get(anchor) === card) this.cards.delete(anchor);
		};
	}

	/** Tells `listener` after every change (for what depends on the sets as a whole). */
	subscribeAll(listener: () => void): () => void {
		this.all.add(listener);
		return () => void this.all.delete(listener);
	}

	/** Grows with every change. */
	getVersion = () => this.version;

	toggleDetails(anchor: string) {
		this.change(() => (this.details = toggled(this.details, anchor)));
	}
	toggleRaw(anchor: string) {
		this.change(() => (this.raw = toggled(this.raw, anchor)));
	}
	toggleForm(anchor: string) {
		this.change(() => (this.openForms = toggled(this.openForms, anchor)));
	}
	setDetails(anchors: ReadonlySet<string>) {
		this.change(() => (this.details = new Set(anchors)));
	}
	setOpenForms(anchors: ReadonlySet<string>) {
		this.change(() => (this.openForms = new Set(anchors)));
	}
	addOpenForms(anchors: Iterable<string>) {
		this.change(() => (this.openForms = new Set([...this.openForms, ...anchors])));
	}
	setSearch(search: SearchResult | undefined) {
		this.change(() => (this.search = search));
	}
	setShowRemoved(show: boolean) {
		this.change(() => (this.showRemoved = show));
	}

	private change(apply: () => void) {
		apply();
		this.version += 1;
		for (const [anchor, card] of this.cards) {
			const mask = this.getMask(anchor);
			if (mask === card.mask) continue;
			card.mask = mask;
			for (const listener of [...card.listeners]) listener();
		}
		for (const listener of [...this.all]) listener();
	}
}

function toggled(set: ReadonlySet<string>, anchor: string): ReadonlySet<string> {
	const next = new Set(set);
	if (!next.delete(anchor)) next.add(anchor);
	return next;
}
