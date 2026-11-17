import { useCallback, useEffect, useState, type RefObject } from "react";

/**
 * The height an element needs to reach the lower edge of the window, from its
 * own top edge on (at least `minimum`, so that a small window scrolls the page
 * instead of squeezing the content). It is measured again when the window or
 * the page changes its size (a banner that appears moves the element down).
 */
export function useFillViewportHeight(ref: RefObject<HTMLElement | null>, minimum: number): number {
	const [height, setHeight] = useState(minimum);
	const measure = useCallback(() => {
		const element = ref.current;
		if (!element) return;
		setHeight(Math.max(minimum, Math.floor(window.innerHeight - element.getBoundingClientRect().top)));
	}, [ref, minimum]);

	useEffect(() => {
		measure();
		window.addEventListener("resize", measure);
		const observer = typeof ResizeObserver === "undefined" ? undefined : new ResizeObserver(measure);
		observer?.observe(document.body);
		return () => {
			window.removeEventListener("resize", measure);
			observer?.disconnect();
		};
	}, [measure]);

	return height;
}
