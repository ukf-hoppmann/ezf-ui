import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { processManagerTestIds } from "../../../../../src/plugins/process-manager/testIds";
import { TreeResizeHandle } from "../../../../../src/plugins/process-manager/TreeResizeHandle";

afterEach(cleanup);

function renderHandle(width = 320) {
	const onChange = vi.fn();
	render(<TreeResizeHandle width={width} minWidth={240} maxWidth={720} onChange={onChange} />);
	return { onChange, handle: screen.getByTestId(processManagerTestIds.treeResizeHandle) };
}

describe("TreeResizeHandle", () => {
	it("is a vertical separator that tells its width", () => {
		const { handle } = renderHandle();

		expect(handle.getAttribute("role")).toBe("separator");
		expect(handle.getAttribute("aria-orientation")).toBe("vertical");
		expect(handle.getAttribute("aria-valuenow")).toBe("320");
		expect(handle.getAttribute("aria-valuemin")).toBe("240");
		expect(handle.getAttribute("aria-valuemax")).toBe("720");
	});

	it("widens and narrows the tree with the arrow keys", () => {
		const { handle, onChange } = renderHandle();

		fireEvent.keyDown(handle, { key: "ArrowRight" });
		fireEvent.keyDown(handle, { key: "ArrowLeft" });

		expect(onChange).toHaveBeenNthCalledWith(1, 336);
		expect(onChange).toHaveBeenNthCalledWith(2, 304);
	});

	it("ignores other keys", () => {
		const { handle, onChange } = renderHandle();

		fireEvent.keyDown(handle, { key: "ArrowUp" });

		expect(onChange).not.toHaveBeenCalled();
	});

	it("follows the pointer while it is dragged, from where the drag started", () => {
		const { handle, onChange } = renderHandle();

		fireEvent.pointerDown(handle, { clientX: 400, pointerId: 1 });
		fireEvent.pointerMove(handle, { clientX: 460, pointerId: 1 });
		fireEvent.pointerMove(handle, { clientX: 380, pointerId: 1 });

		expect(onChange).toHaveBeenNthCalledWith(1, 380);
		expect(onChange).toHaveBeenNthCalledWith(2, 300);
	});

	it("does nothing when the pointer moves without a drag, and after the drag ended", () => {
		const { handle, onChange } = renderHandle();

		fireEvent.pointerMove(handle, { clientX: 500, pointerId: 1 });
		fireEvent.pointerDown(handle, { clientX: 400, pointerId: 1 });
		fireEvent.pointerUp(handle, { pointerId: 1 });
		fireEvent.pointerMove(handle, { clientX: 500, pointerId: 1 });

		expect(onChange).not.toHaveBeenCalled();
	});

	it("never goes below the least or above the most width", () => {
		const { handle, onChange } = renderHandle();

		fireEvent.pointerDown(handle, { clientX: 400, pointerId: 1 });
		fireEvent.pointerMove(handle, { clientX: 5000, pointerId: 1 });
		fireEvent.pointerMove(handle, { clientX: -5000, pointerId: 1 });

		expect(onChange).toHaveBeenNthCalledWith(1, 720);
		expect(onChange).toHaveBeenNthCalledWith(2, 240);
	});
});
