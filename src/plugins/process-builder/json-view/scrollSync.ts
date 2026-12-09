/** Elements with an anchor and the distance of their upper edge from the top of the scrolling content. */
export interface AnchorPosition {
	anchor: string;
	top: number;
}

/** How far below the upper edge an element still counts as the top one. */
const tolerance = 8;

/**
 * The top element of a scrolling list: the innermost one (the last in document order)
 * whose upper edge is at or above `scrollTop + 8`; nothing if none has got there yet.
 */
export function topAnchor(anchors: readonly AnchorPosition[], scrollTop: number): string | undefined {
	let found: string | undefined;
	for (const { anchor, top } of anchors) if (top <= scrollTop + tolerance) found = anchor;
	return found;
}
