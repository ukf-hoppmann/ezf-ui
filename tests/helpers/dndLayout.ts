/**
 * jsdom has no layout. For tests of dragging, every element gets a box by its
 * place among its siblings (40 high, 200 wide, one row after the other); what
 * lies in the tree of the process builder sits on the left, everything else
 * 300 to the right of it, the paper „Hinzufügen“ another 300 further right. A line of the tree where the block „Formular“
 * becomes a main form (`form-gap`) is a thin box of 8 over the edge in front of the row that follows it. So the keyboard finds the neighbour
 * above or below in the same column and the tree at its left.
 */
const real = Element.prototype.getBoundingClientRect;
const treeTestId = "process-builder.tree";
const addPanelTestId = "process-builder.add-panel";
const gapSelector = "[data-testid^='process-builder.form-gap.']";

export function stubDndLayout() {
	Element.prototype.getBoundingClientRect = function (this: Element) {
		const tree = this.closest(`[data-testid='${treeTestId}']`);
		// The label that follows a building block (the overlay of dnd-kit) starts at the second row, right of the lists.
		if (this.firstElementChild?.matches("[data-testid='process-builder.drag-label']")) {
			return { x: 600, y: 40, top: 40, bottom: 80, left: 600, right: 800, width: 200, height: 40, toJSON: () => ({}) } as DOMRect;
		}
		if (tree && this.matches(gapSelector)) {
			const before = [...tree.querySelectorAll("[role=treeitem]")].filter((item) => this.compareDocumentPosition(item) & Node.DOCUMENT_POSITION_PRECEDING).length;
			const top = before * 40 - 4;
			return { x: 0, y: top, top, bottom: top + 8, left: 0, right: 200, width: 200, height: 8, toJSON: () => ({}) } as DOMRect;
		}
		// Rows of the tree lie one below the other in document order, whatever their nesting; what is inside a row sits where the row sits.
		const row = tree ? (this.matches("[role=treeitem]") ? this : this.closest("[role=treeitem]")) : null;
		const index = tree && row ? [...tree.querySelectorAll("[role=treeitem]")].indexOf(row) : this.parentElement ? [...this.parentElement.children].indexOf(this) : 0;
		const left = tree ? 0 : this.closest(`[data-testid='${addPanelTestId}']`) ? 600 : 300;
		const top = index * 40;
		return { x: left, y: top, top, bottom: top + 40, left, right: left + 200, width: 200, height: 40, toJSON: () => ({}) } as DOMRect;
	};
}

export function restoreDndLayout() {
	Element.prototype.getBoundingClientRect = real;
}
