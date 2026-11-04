import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { TreeRowText } from "../../../../../src/shared/tree/TreeRowText";

/** `src/shared` knows no test ids of a plugin: the owner of the tree passes its own; here a local one. */
const expandedId = "test.tree-name-expanded";
const longName = "Aliquots : 2026-10-23 14:03 (Zellkultur, Passage 12)";

/** jsdom has no layout: it says how wide the text is and how much room it has. */
function layout(scrollWidth: number, clientWidth: number) {
	vi.spyOn(HTMLElement.prototype, "scrollWidth", "get").mockReturnValue(scrollWidth);
	vi.spyOn(HTMLElement.prototype, "clientWidth", "get").mockReturnValue(clientWidth);
}

afterEach(() => {
	cleanup();
	vi.restoreAllMocks();
});

describe("TreeRowText", () => {
	it("shows the full name over the rows beside it while the pointer is on a cut-off text, and takes it away after", async () => {
		layout(300, 120);
		render(<TreeRowText text={longName} expandedTestId={expandedId} />);
		const text = screen.getByText(longName);
		expect(screen.queryByTestId(expandedId)).toBeNull();

		fireEvent.mouseEnter(text);

		expect((await screen.findByTestId(expandedId)).textContent).toBe(longName);
		fireEvent.mouseLeave(text);
		await waitFor(() => expect(screen.queryByTestId(expandedId)).toBeNull());
	});

	it("shows nothing extra when the text fits", () => {
		layout(100, 120);
		render(<TreeRowText text={longName} expandedTestId={expandedId} />);

		fireEvent.mouseEnter(screen.getByText(longName));

		expect(screen.queryByTestId(expandedId)).toBeNull();
	});
});
