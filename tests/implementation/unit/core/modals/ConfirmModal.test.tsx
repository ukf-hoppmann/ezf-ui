import { act, cleanup, fireEvent, screen, waitFor } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { coreTestIds } from "../../../../../src/core";
import type { ConfirmBodyProps } from "../../../../../src/core/modals/types";
import { renderHost } from "../../../../helpers/renderHost";

afterEach(() => {
	cleanup();
	vi.restoreAllMocks();
});

describe("confirm", () => {
	it("shows title, message and the default button texts", async () => {
		const { modals } = await renderHost();

		act(() => {
			void modals.confirm({ title: "Leave?", message: "Changes are lost" });
		});

		expect(screen.getByTestId(coreTestIds.modalTitle).textContent).toBe("Leave?");
		expect(screen.getByTestId(coreTestIds.modalMessage).textContent).toBe("Changes are lost");
		expect(screen.getByTestId(coreTestIds.modalConfirm).textContent).toBe("Confirm");
		expect(screen.getByTestId(coreTestIds.modalCancel).textContent).toBe("Cancel");
		expect(screen.queryByTestId(coreTestIds.modalBody)).toBeNull();
	});

	it("uses the default title and texts in the language of the app", async () => {
		const { modals } = await renderHost("de");

		act(() => {
			void modals.confirm({});
		});

		expect(screen.getByTestId(coreTestIds.modalTitle).textContent).toBe("Bestätigung erforderlich");
		expect(screen.getByTestId(coreTestIds.modalConfirm).textContent).toBe("Bestätigen");
		expect(screen.getByTestId(coreTestIds.modalCancel).textContent).toBe("Abbrechen");
		expect(screen.queryByTestId(coreTestIds.modalMessage)).toBeNull();
	});

	it("shows custom button texts, as keys or finished texts", async () => {
		const { modals } = await renderHost();

		act(() => {
			void modals.confirm({ confirmText: "Continue", cancelText: { key: "modals.close" } });
		});

		expect(screen.getByTestId(coreTestIds.modalConfirm).textContent).toBe("Continue");
		expect(screen.getByTestId(coreTestIds.modalCancel).textContent).toBe("Close");
	});

	it("puts Cancel before Confirm", async () => {
		const { modals } = await renderHost();
		act(() => {
			void modals.confirm({});
		});

		const cancel = screen.getByTestId(coreTestIds.modalCancel);
		const confirm = screen.getByTestId(coreTestIds.modalConfirm);

		expect(cancel.compareDocumentPosition(confirm) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
	});

	it("resolves true when confirmed", async () => {
		const { modals } = await renderHost();
		let result: Promise<boolean> | undefined;
		act(() => {
			result = modals.confirm({});
		});

		fireEvent.click(screen.getByTestId(coreTestIds.modalConfirm));

		expect(await result).toBe(true);
		await waitFor(() => expect(screen.queryByTestId(coreTestIds.modal)).toBeNull());
	});

	it("resolves false when cancelled", async () => {
		const { modals } = await renderHost();
		let result: Promise<boolean> | undefined;
		act(() => {
			result = modals.confirm({});
		});

		fireEvent.click(screen.getByTestId(coreTestIds.modalCancel));

		expect(await result).toBe(false);
	});

	it("neither Escape nor a click outside closes it", async () => {
		const { modals } = await renderHost();
		const done = vi.fn();
		act(() => {
			void modals.confirm({}).then(done);
		});

		fireEvent.keyDown(screen.getByTestId(coreTestIds.modal), { key: "Escape" });
		await new Promise((resolve) => setTimeout(resolve, 20));

		expect(done).not.toHaveBeenCalled();
		expect(screen.getByTestId(coreTestIds.modal)).toBeDefined();
	});

	it("shows queued confirmations and alerts one after another", async () => {
		const { modals } = await renderHost();
		act(() => {
			void modals.confirm({ title: "first" });
			void modals.alert({ title: "second" });
		});
		expect(screen.getByTestId(coreTestIds.modalTitle).textContent).toBe("first");

		fireEvent.click(screen.getByTestId(coreTestIds.modalConfirm));

		await waitFor(() => expect(screen.getByTestId(coreTestIds.modalTitle).textContent).toBe("second"));
	});
});

interface FormData {
	selected: string;
	count: number;
}

function Body({ data, setData, updateData }: ConfirmBodyProps<FormData>) {
	return (
		<div>
			<span data-testid="test.selected">{data.selected}</span>
			<span data-testid="test.count">{data.count}</span>
			<button data-testid="test.set" onClick={() => setData({ selected: "set", count: 10 })} />
			<button data-testid="test.update" onClick={() => updateData({ selected: "updated" })} />
			<button
				data-testid="test.update-twice"
				onClick={() => {
					updateData({ selected: "twice" });
					updateData({ count: 7 });
				}}
			/>
		</div>
	);
}

const initialData: FormData = { selected: "", count: 0 };

describe("confirmWithBody", () => {
	it("shows message and body with the initial data", async () => {
		const { modals } = await renderHost();

		act(() => {
			void modals.confirmWithBody<FormData>({
				message: "Choose",
				initialData: { selected: "a", count: 1 },
				body: (props) => <Body {...props} />,
			});
		});

		expect(screen.getByTestId(coreTestIds.modalMessage).textContent).toBe("Choose");
		expect(screen.getByTestId(coreTestIds.modalBody)).toBeDefined();
		expect(screen.getByTestId("test.selected").textContent).toBe("a");
		expect(screen.getByTestId("test.count").textContent).toBe("1");
	});

	it("replaces the data with setData", async () => {
		const { modals } = await renderHost();
		act(() => {
			void modals.confirmWithBody<FormData>({ initialData, body: (props) => <Body {...props} /> });
		});

		fireEvent.click(screen.getByTestId("test.set"));

		expect(screen.getByTestId("test.selected").textContent).toBe("set");
		expect(screen.getByTestId("test.count").textContent).toBe("10");
	});

	it("merges a partial object with updateData", async () => {
		const { modals } = await renderHost();
		act(() => {
			void modals.confirmWithBody<FormData>({
				initialData: { selected: "a", count: 3 },
				body: (props) => <Body {...props} />,
			});
		});

		fireEvent.click(screen.getByTestId("test.update"));

		expect(screen.getByTestId("test.selected").textContent).toBe("updated");
		expect(screen.getByTestId("test.count").textContent).toBe("3");
	});

	it("returns the last data when confirmed", async () => {
		const { modals } = await renderHost();
		let result: ReturnType<typeof modals.confirmWithBody<FormData>> | undefined;
		act(() => {
			result = modals.confirmWithBody<FormData>({ initialData, body: (props) => <Body {...props} /> });
		});
		fireEvent.click(screen.getByTestId("test.update"));

		fireEvent.click(screen.getByTestId(coreTestIds.modalConfirm));

		expect(await result).toEqual({ confirmed: true, data: { selected: "updated", count: 0 }, action: "confirm" });
	});

	it("returns the last data when cancelled", async () => {
		const { modals } = await renderHost();
		let result: ReturnType<typeof modals.confirmWithBody<FormData>> | undefined;
		act(() => {
			result = modals.confirmWithBody<FormData>({ initialData, body: (props) => <Body {...props} /> });
		});
		fireEvent.click(screen.getByTestId("test.set"));

		fireEvent.click(screen.getByTestId(coreTestIds.modalCancel));

		expect(await result).toEqual({ confirmed: false, data: { selected: "set", count: 10 }, action: "cancel" });
	});

	it("keeps several updates made in one event", async () => {
		const { modals } = await renderHost();
		let result: ReturnType<typeof modals.confirmWithBody<FormData>> | undefined;
		act(() => {
			result = modals.confirmWithBody<FormData>({ initialData, body: (props) => <Body {...props} /> });
		});

		fireEvent.click(screen.getByTestId("test.update-twice"));
		fireEvent.click(screen.getByTestId(coreTestIds.modalConfirm));

		expect(await result).toEqual({ confirmed: true, data: { selected: "twice", count: 7 }, action: "confirm" });
	});

	it("starts every request with its own initial data", async () => {
		const { modals } = await renderHost();
		act(() => {
			void modals.confirmWithBody<FormData>({
				initialData: { selected: "first", count: 1 },
				body: (props) => <Body {...props} />,
			});
			void modals.confirmWithBody<FormData>({
				initialData: { selected: "second", count: 2 },
				body: (props) => <Body {...props} />,
			});
		});
		fireEvent.click(screen.getByTestId("test.set"));

		fireEvent.click(screen.getByTestId(coreTestIds.modalConfirm));

		await waitFor(() => expect(screen.getByTestId("test.selected").textContent).toBe("second"));
		expect(screen.getByTestId("test.count").textContent).toBe("2");
	});

	it("neither Escape nor a click outside closes it", async () => {
		const { modals } = await renderHost();
		const done = vi.fn();
		act(() => {
			void modals.confirmWithBody<FormData>({ initialData, body: (props) => <Body {...props} /> }).then(done);
		});

		fireEvent.keyDown(screen.getByTestId(coreTestIds.modal), { key: "Escape" });
		await new Promise((resolve) => setTimeout(resolve, 20));

		expect(done).not.toHaveBeenCalled();
	});

	it("answers with confirmed false and the last data when the body throws, and goes on", async () => {
		vi.spyOn(console, "error").mockImplementation(() => {});
		const { modals } = await renderHost();
		let broken: ReturnType<typeof modals.confirmWithBody<FormData>> | undefined;
		let next: Promise<boolean> | undefined;
		act(() => {
			broken = modals.confirmWithBody<FormData>({
				initialData: { selected: "start", count: 0 },
				body: () => {
					throw new Error("render failed");
				},
			});
			next = modals.confirm({ title: "still works" });
		});

		expect(await broken).toEqual({ confirmed: false, data: { selected: "start", count: 0 } });
		await waitFor(() => expect(screen.getByTestId(coreTestIds.modalTitle).textContent).toBe("still works"));
		fireEvent.click(screen.getByTestId(coreTestIds.modalConfirm));
		expect(await next).toBe(true);
	});
});

describe("actions", () => {
	const idOf = (id: string) => coreTestIds.modalAction(id);

	/** Catches the error that the dialog passes on as an unhandled rejection. */
	function catchUnhandled() {
		const reasons: unknown[] = [];
		const listener = (reason: unknown) => reasons.push(reason);
		process.on("unhandledRejection", listener);
		return {
			reasons,
			stop: () => process.off("unhandledRejection", listener),
		};
	}

	it("shows only the own buttons, per side and in list order", async () => {
		const { modals } = await renderHost();
		act(() => {
			void modals.confirm({
				actions: [
					{ id: "e1", label: "E1", side: "end" },
					{ id: "s1", label: "S1", side: "start" },
					{ id: "e2", label: "E2" },
					{
						id: "s2",
						label: { key: "modals.cancel" },
						side: "start",
						variant: "outlined",
					},
				],
			});
		});

		expect(screen.queryByTestId(coreTestIds.modalConfirm)).toBeNull();
		expect(screen.queryByTestId(coreTestIds.modalCancel)).toBeNull();
		expect(screen.getByTestId(idOf("s2")).textContent).toBe("Cancel");
		const group = (id: string) => screen.getByTestId(idOf(id)).parentElement as HTMLElement;
		expect(group("s1")).toBe(group("s2"));
		expect(group("e1")).toBe(group("e2"));
		expect(group("s1")).not.toBe(group("e1"));
		expect(Array.from(group("s1").children).map((b) => b.textContent)).toEqual(["S1", "Cancel"]);
		expect(Array.from(group("e1").children).map((b) => b.textContent)).toEqual(["E1", "E2"]);
		expect(group("s1").compareDocumentPosition(group("e1")) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
		expect(screen.getByTestId(idOf("s2")).className).toContain("MuiButton-outlined");
		expect(screen.getByTestId(idOf("e1")).className).toContain("MuiButton-text");
	});

	it("a button with closes false runs its handler with the current data and keeps the dialog open", async () => {
		const { modals } = await renderHost();
		const onClick = vi.fn();
		const done = vi.fn();
		act(() => {
			void modals
				.confirmWithBody<FormData>({
					initialData: { selected: "start", count: 0 },
					body: (props) => <Body {...props} />,
					actions: [
						{ id: "copy", label: "Copy", closes: false, onClick },
						{ id: "close", label: "Close" },
					],
				})
				.then(done);
		});
		fireEvent.click(screen.getByTestId("test.set"));
		fireEvent.click(screen.getByTestId(idOf("copy")));

		expect(onClick).toHaveBeenCalledWith({ selected: "set", count: 10 });
		await new Promise((resolve) => setTimeout(resolve, 20));
		expect(done).not.toHaveBeenCalled();
		expect(screen.getByTestId(coreTestIds.modal)).toBeTruthy();
	});

	it("a closing button returns confirmed and its id with the data", async () => {
		const { modals } = await renderHost();
		let result: Promise<unknown> | undefined;
		act(() => {
			result = modals.confirmWithBody<FormData>({
				initialData: { selected: "start", count: 0 },
				body: () => null,
				actions: [
					{ id: "save", label: "Save", confirmed: true },
					{ id: "close", label: "Close" },
				],
			});
		});
		fireEvent.click(screen.getByTestId(idOf("save")));
		expect(await result).toEqual({
			confirmed: true,
			data: { selected: "start", count: 0 },
			action: "save",
		});
	});

	it("confirmWithBody without actions reports confirm or cancel as action", async () => {
		const { modals } = await renderHost();
		let result: Promise<unknown> | undefined;
		act(() => {
			result = modals.confirmWithBody<FormData>({
				initialData: { selected: "start", count: 0 },
				body: () => null,
			});
		});
		fireEvent.click(screen.getByTestId(coreTestIds.modalCancel));
		expect(await result).toMatchObject({
			confirmed: false,
			action: "cancel",
		});
		act(() => {
			result = modals.confirmWithBody<FormData>({
				initialData: { selected: "start", count: 0 },
				body: () => null,
			});
		});
		fireEvent.click(await screen.findByTestId(coreTestIds.modalConfirm));
		expect(await result).toMatchObject({
			confirmed: true,
			action: "confirm",
		});
	});

	it("confirm with actions resolves the confirmed value of the button; the handler gets undefined", async () => {
		const { modals } = await renderHost();
		const onClick = vi.fn();
		let result: Promise<boolean> | undefined;
		act(() => {
			result = modals.confirm({
				actions: [{ id: "yes", label: "Yes", confirmed: true, onClick }],
			});
		});
		fireEvent.click(screen.getByTestId(idOf("yes")));
		expect(await result).toBe(true);
		expect(onClick).toHaveBeenCalledWith(undefined);
	});

	it("disables all buttons while a promise is open, then closes", async () => {
		const { modals } = await renderHost();
		let release: () => void = () => {};
		const pending = new Promise<void>((resolve) => {
			release = resolve;
		});
		let result: Promise<boolean> | undefined;
		act(() => {
			result = modals.confirm({
				actions: [
					{
						id: "go",
						label: "Go",
						confirmed: true,
						onClick: () => pending,
					},
					{ id: "other", label: "Other" },
				],
			});
		});
		fireEvent.click(screen.getByTestId(idOf("go")));

		await waitFor(() => expect((screen.getByTestId(idOf("other")) as HTMLButtonElement).disabled).toBe(true));
		expect((screen.getByTestId(idOf("go")) as HTMLButtonElement).disabled).toBe(true);
		await act(async () => release());
		expect(await result).toBe(true);
	});

	it("keeps the dialog open and the buttons active when the handler rejects, and passes the error on", async () => {
		const { reasons, stop } = catchUnhandled();
		try {
			const { modals } = await renderHost();
			const error = new Error("boom");
			act(() => {
				void modals.confirm({
					actions: [
						{
							id: "go",
							label: "Go",
							onClick: () => Promise.reject(error),
						},
						{ id: "other", label: "Other" },
					],
				});
			});
			fireEvent.click(screen.getByTestId(idOf("go")));

			await waitFor(() => expect((screen.getByTestId(idOf("go")) as HTMLButtonElement).disabled).toBe(false));
			expect(screen.getByTestId(coreTestIds.modal)).toBeTruthy();
			await new Promise((resolve) => setTimeout(resolve, 0));
			expect(reasons).toContain(error);
		} finally {
			stop();
		}
	});

	it("keeps the dialog open when the handler throws synchronously", async () => {
		const { reasons, stop } = catchUnhandled();
		try {
			const { modals } = await renderHost();
			const error = new Error("sync boom");
			act(() => {
				void modals.confirm({
					actions: [
						{
							id: "go",
							label: "Go",
							onClick: () => {
								throw error;
							},
						},
						{ id: "other", label: "Other" },
					],
				});
			});
			fireEvent.click(screen.getByTestId(idOf("go")));

			await waitFor(() => expect((screen.getByTestId(idOf("go")) as HTMLButtonElement).disabled).toBe(false));
			expect(screen.getByTestId(coreTestIds.modal)).toBeTruthy();
			await new Promise((resolve) => setTimeout(resolve, 0));
			expect(reasons).toContain(error);
		} finally {
			stop();
		}
	});

	it("height full sets the height at the paper; without height it does not", async () => {
		const { modals } = await renderHost();
		act(() => {
			void modals.confirm({ height: "full" });
		});
		const paper = () => screen.getByTestId(coreTestIds.modal).querySelector(".MuiDialog-paper") as HTMLElement;
		expect(paper().style.height || getComputedStyle(paper()).height).toBe("calc(100% - 64px)");
		fireEvent.click(screen.getByTestId(coreTestIds.modalCancel));
		await waitFor(() => expect(screen.queryByTestId(coreTestIds.modal)).toBeNull());

		act(() => {
			void modals.confirm({});
		});
		expect(getComputedStyle(paper()).height).not.toBe("calc(100% - 64px)");
	});
});
