import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { useViewportMaxHeight } from "../../../../../src/plugins/process-manager/tree/useViewportMaxHeight";

/** A box whose top edge in the document is `top`; the hook gives it the height down to the bottom of the window. */
function Box({ gap }: { gap?: number }) {
	const [attach, maxHeight] = useViewportMaxHeight(gap);
	return <div ref={attach} data-testid="box" style={{ maxHeight }} />;
}

let top = 0;
const original = HTMLElement.prototype.getBoundingClientRect;

describe("useViewportMaxHeight", () => {
	beforeEach(() => {
		top = 120;
		Object.defineProperty(window, "innerHeight", { configurable: true, value: 700 });
		Object.defineProperty(window, "scrollY", { configurable: true, value: 0 });
		HTMLElement.prototype.getBoundingClientRect = () => ({ top, bottom: top, left: 0, right: 0, width: 0, height: 0, x: 0, y: top, toJSON: () => ({}) });
	});
	afterEach(() => {
		cleanup();
		HTMLElement.prototype.getBoundingClientRect = original;
	});

	it("limits an element to the space from its top edge to the bottom of the window, minus a gap", () => {
		render(<Box />);
		expect(screen.getByTestId("box").style.maxHeight).toBe("564px");
	});

	it("takes the gap as given", () => {
		render(<Box gap={40} />);
		expect(screen.getByTestId("box").style.maxHeight).toBe("540px");
	});

	it("measures from the top of the document, so scrolling the page changes nothing", () => {
		Object.defineProperty(window, "scrollY", { configurable: true, value: 50 });
		top = 70;
		render(<Box />);
		expect(screen.getByTestId("box").style.maxHeight).toBe("564px");
	});

	it("measures again when the window is resized", () => {
		render(<Box />);
		act(() => {
			Object.defineProperty(window, "innerHeight", { configurable: true, value: 500 });
			fireEvent(window, new Event("resize"));
		});
		expect(screen.getByTestId("box").style.maxHeight).toBe("364px");
	});

	it("never goes below a minimum, so a small window keeps the element usable", () => {
		top = 650;
		render(<Box />);
		expect(screen.getByTestId("box").style.maxHeight).toBe("240px");
	});
});
