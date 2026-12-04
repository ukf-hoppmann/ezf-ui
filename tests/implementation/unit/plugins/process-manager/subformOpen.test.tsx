import { cleanup, fireEvent, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { fieldRegister } from "../../../../../src/plugins/process-manager/fields/fieldRegister";
import { SubformOpenProvider } from "../../../../../src/plugins/process-manager/fields/subformOpen";
import { processManagerTestIds } from "../../../../../src/plugins/process-manager/testIds";
import { field } from "../../../../helpers/processManagerForms";
import { renderWithFormTexts } from "../../../../helpers/renderWithFormTexts";

afterEach(cleanup);

const subform = field("sub", "form", { field_label: "Medikation" });
const noop = { onChange: vi.fn(), onFocus: vi.fn(), onBlur: vi.fn() };

describe("SubformField with its own way to open the subform", () => {
	it("shows the label and a button with the given text, but no number of entries, and needs neither node nor actions", async () => {
		const Component = fieldRegister.form!;
		await renderWithFormTexts(
			<SubformOpenProvider value={{ label: "Unterformular öffnen", open: vi.fn() }}>
				<Component field={subform} {...noop} />
			</SubformOpenProvider>,
		);

		expect(screen.getByTestId(processManagerTestIds.subformRow("sub")).textContent).toContain("Medikation");
		expect(screen.getByTestId(processManagerTestIds.subformOpenButton("sub")).textContent).toBe("Unterformular öffnen");
		expect(screen.queryByTestId(processManagerTestIds.subformCount("sub"))).toBeNull();
		expect(screen.queryByTestId(processManagerTestIds.subformAddButton("sub"))).toBeNull();
	});

	it("calls the given action with its field when the button is pressed", async () => {
		const open = vi.fn();
		const Component = fieldRegister.form!;
		await renderWithFormTexts(
			<SubformOpenProvider value={{ label: "Öffnen", open }}>
				<Component field={subform} {...noop} />
			</SubformOpenProvider>,
		);

		fireEvent.click(screen.getByTestId(processManagerTestIds.subformOpenButton("sub")));

		expect(open).toHaveBeenCalledOnce();
		expect(open).toHaveBeenCalledWith(subform);
	});

	it("shows nothing outside of the page without it, as before", async () => {
		const Component = fieldRegister.form!;
		await renderWithFormTexts(<Component field={subform} {...noop} />);

		expect(screen.queryByTestId(processManagerTestIds.subformRow("sub"))).toBeNull();
	});
});
