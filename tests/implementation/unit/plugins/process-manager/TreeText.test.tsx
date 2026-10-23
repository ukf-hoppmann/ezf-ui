import { act, cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { NameModeContext, useNameMode, type NameMode } from "../../../../../src/plugins/process-manager/nameMode";
import { processManagerTestIds } from "../../../../../src/plugins/process-manager/testIds";
import { NameModeSwitch, RowText } from "../../../../../src/plugins/process-manager/TreeText";

const ids = processManagerTestIds;
const longName = "Aliquots : 2026-10-23 14:03 (Zellkultur, Passage 12)";

/** jsdom has no layout: it says how wide the text is and how much room it has. */
function layout(scrollWidth: number, clientWidth: number) {
	vi.spyOn(HTMLElement.prototype, "scrollWidth", "get").mockReturnValue(scrollWidth);
	vi.spyOn(HTMLElement.prototype, "clientWidth", "get").mockReturnValue(clientWidth);
}

function renderText(mode: NameMode) {
	render(
		<NameModeContext value={mode}>
			<RowText text={longName} />
		</NameModeContext>,
	);
	return screen.getByText(longName);
}

afterEach(() => {
	cleanup();
	vi.restoreAllMocks();
});

describe("RowText in the mode tooltip", () => {
	it("shows the full name in a tooltip when the text is cut off", async () => {
		layout(300, 120);
		const text = renderText("tooltip");

		fireEvent.mouseEnter(text);
		fireEvent.mouseOver(text);

		expect((await screen.findByRole("tooltip", {}, { timeout: 2000 })).textContent).toBe(longName);
	});

	it("shows no tooltip when the text fits", async () => {
		layout(100, 120);
		const text = renderText("tooltip");

		fireEvent.mouseEnter(text);
		fireEvent.mouseOver(text);

		await new Promise((resolve) => setTimeout(resolve, 600));
		expect(screen.queryByRole("tooltip")).toBeNull();
	});
});

describe("RowText in the mode expand", () => {
	it("shows the full name over the rows beside it while the pointer is on a cut-off text, and takes it away after", async () => {
		layout(300, 120);
		const text = renderText("expand");
		expect(screen.queryByTestId(ids.treeNameExpanded)).toBeNull();

		fireEvent.mouseEnter(text);

		expect((await screen.findByTestId(ids.treeNameExpanded)).textContent).toBe(longName);
		fireEvent.mouseLeave(text);
		await waitFor(() => expect(screen.queryByTestId(ids.treeNameExpanded)).toBeNull());
	});

	it("shows nothing extra when the text fits", () => {
		layout(100, 120);
		const text = renderText("expand");

		fireEvent.mouseEnter(text);

		expect(screen.queryByTestId(ids.treeNameExpanded)).toBeNull();
	});
});

/** The storage of the browser, kept in memory; with `blocked` every use throws, as in a private window. */
function useFakeStorage(blocked = false) {
	const data = new Map<string, string>();
	const fake = {
		getItem: (key: string) => {
			if (blocked) throw new Error("blocked");
			return data.get(key) ?? null;
		},
		setItem: (key: string, value: string) => {
			if (blocked) throw new Error("blocked");
			data.set(key, value);
		},
	};
	Object.defineProperty(window, "localStorage", { value: fake, configurable: true });
	return data;
}

describe("the name mode switch", () => {
	let stored: Map<string, string>;
	beforeEach(() => {
		stored = useFakeStorage();
	});

	function Probe() {
		const [mode, setMode] = useNameMode();
		return <NameModeSwitch mode={mode} onChange={setMode} />;
	}
	const pressed = (mode: NameMode) => screen.getByTestId(ids.nameModeOption(mode)).getAttribute("aria-pressed");

	it("starts with the tooltip, switches to the other mode, and keeps the choice in this browser", () => {
		const first = render(<Probe />);
		expect(pressed("tooltip")).toBe("true");

		act(() => {
			fireEvent.click(screen.getByTestId(ids.nameModeOption("expand")));
		});

		expect(pressed("expand")).toBe("true");
		expect(stored.get("process-manager.nameMode")).toBe("expand");
		first.unmount();
		render(<Probe />);
		expect(pressed("expand")).toBe("true");
	});

	it("keeps the chosen mode when it is chosen again", () => {
		render(<Probe />);

		fireEvent.click(screen.getByTestId(ids.nameModeOption("tooltip")));

		expect(pressed("tooltip")).toBe("true");
	});

	it("works when the browser keeps no data", () => {
		useFakeStorage(true);
		render(<Probe />);

		fireEvent.click(screen.getByTestId(ids.nameModeOption("expand")));

		expect(pressed("expand")).toBe("true");
	});
});
