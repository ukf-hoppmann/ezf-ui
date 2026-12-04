import { useCallback, useEffect, useState } from "react";

/** The least height an element keeps, so that a small window does not squeeze it to nothing. */
const minimumHeight = 240;

/** The room from the top edge of `element` (counted from the top of the document) to the bottom of the window, less `gap`. */
const heightBelow = (element: HTMLElement, gap: number) => Math.max(minimumHeight, Math.round(window.innerHeight - (element.getBoundingClientRect().top + window.scrollY) - gap));

/**
 * Limits an element to the room from its top edge to the bottom of the window,
 * less `gap`: give `attach` as the `ref` of the element and `maxHeight` to its
 * style (with `overflow-y: auto`, it scrolls inside instead of stretching the
 * page). The top edge is taken from the top of the document, so scrolling the
 * page does not change it; the height is measured again when the window
 * changes size or the layout above the element changes (a banner, a header
 * that wraps).
 */
export function useViewportMaxHeight(gap = 16): [attach: (element: HTMLElement | null) => void, maxHeight: number | undefined] {
	const [element, setElement] = useState<HTMLElement | null>(null);
	const [maxHeight, setMaxHeight] = useState<number>();

	const attach = useCallback(
		(next: HTMLElement | null) => {
			setElement(next);
			if (next) setMaxHeight(heightBelow(next, gap));
		},
		[gap],
	);

	useEffect(() => {
		if (!element) return;
		const measure = () => setMaxHeight(heightBelow(element, gap));
		window.addEventListener("resize", measure);
		const observer = typeof ResizeObserver === "undefined" ? undefined : new ResizeObserver(measure);
		observer?.observe(document.body);
		return () => {
			window.removeEventListener("resize", measure);
			observer?.disconnect();
		};
	}, [element, gap]);

	return [attach, maxHeight];
}
