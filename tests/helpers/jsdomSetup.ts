import { configure } from "@testing-library/react";

// Setup of every test of the Vitest configurations for jsdom (`setupFiles`), also of the files among
// them that run in Node.

// `waitFor` and `findBy…` wait up to 3 seconds instead of 1. A full run starts many test files at
// once; a single step can then take longer than a second although it works.
configure({ asyncUtilTimeout: 3000 });

// jsdom lays nothing out, so the grid of ag-grid (since 36.3) measures a viewport width of 0 and
// draws only the first columns. Give its viewport a width, as a browser would: wide enough for all
// columns of every table in the tests, so that each column is drawn. Other elements keep the style
// jsdom computes. Test files that run in Node (`@vitest-environment node`) have no window.
const gridViewportWidth = "5000px";

function giveGridViewportAWidth(win: Window) {
	const computedStyle = win.getComputedStyle.bind(win);
	win.getComputedStyle = ((element: Element, pseudoElement?: string | null) => {
		const style = computedStyle(element, pseudoElement);
		if (!element.classList?.contains("ag-grid-viewport")) return style;
		return new Proxy(style, {
			get(target, property) {
				if (property === "width") return gridViewportWidth;
				const value: unknown = Reflect.get(target, property, target);
				return typeof value === "function" ? value.bind(target) : value;
			},
		});
	}) as typeof win.getComputedStyle;
}

if (typeof window !== "undefined") giveGridViewportAWidth(window);
