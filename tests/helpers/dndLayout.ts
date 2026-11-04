/**
 * jsdom has no layout. For tests of dragging, every element gets a box by its
 * place among its siblings (40 high, 200 wide, one row after the other); what
 * lies in the tree of the process builder sits on the left, everything else
 * 300 to the right of it, the palette another 300 further right. So the keyboard finds the neighbour
 * above or below in the same column and the tree at its left.
 */
const real = Element.prototype.getBoundingClientRect;
const treeTestId = "process-builder.tree";
const paletteTestId = "process-builder.palette";

export function stubDndLayout() {
	Element.prototype.getBoundingClientRect = function (this: Element) {
		const tree = this.closest(`[data-testid='${treeTestId}']`);
		// Rows of the tree lie one below the other in document order, whatever their nesting; what is inside a row sits where the row sits.
		const row = tree ? (this.matches("[role=treeitem]") ? this : this.closest("[role=treeitem]")) : null;
		const index = tree && row ? [...tree.querySelectorAll("[role=treeitem]")].indexOf(row) : this.parentElement ? [...this.parentElement.children].indexOf(this) : 0;
		const left = tree ? 0 : this.closest(`[data-testid='${paletteTestId}']`) ? 600 : 300;
		const top = index * 40;
		return { x: left, y: top, top, bottom: top + 40, left, right: left + 200, width: 200, height: 40, toJSON: () => ({}) } as DOMRect;
	};
}

export function restoreDndLayout() {
	Element.prototype.getBoundingClientRect = real;
}
