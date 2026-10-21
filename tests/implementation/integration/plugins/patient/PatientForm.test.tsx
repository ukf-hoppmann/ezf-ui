import { cleanup, fireEvent, screen, waitFor } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { patientTestIds } from "../../../../../src/plugins/patient";
import { PatientForm } from "../../../../../src/plugins/patient/PatientForm";
import { emptyPatientFormValues, patientFormValues, type PatientFormField } from "../../../../../src/plugins/patient/patientFormModel";
import { banners } from "../../../../../src/core";
import { anna, renderWithPatient } from "../../../../helpers/patientHost";

const initial = patientFormValues(anna);
const field = (name: PatientFormField) => screen.getByTestId(patientTestIds.formField(name)) as HTMLInputElement;
const error = (name: PatientFormField) => screen.queryByTestId(patientTestIds.formError(name))?.textContent;
const type = (name: PatientFormField, value: string) => fireEvent.change(field(name), { target: { value } });
const save = () => fireEvent.click(screen.getByTestId(patientTestIds.formSave));

async function renderForm(options: { values?: typeof initial; onSubmit?: () => Promise<void> | void; lng?: string } = {}) {
	const onSubmit = vi.fn(options.onSubmit ?? (() => undefined));
	const onCancel = vi.fn();
	const onDirtyChange = vi.fn();
	await renderWithPatient(<PatientForm initial={options.values ?? initial} onSubmit={onSubmit} onCancel={onCancel} onDirtyChange={onDirtyChange} />, { lng: options.lng });
	return { onSubmit, onCancel, onDirtyChange };
}

afterEach(() => {
	cleanup();
	banners.clear();
});

describe("PatientForm", () => {
	it("shows the five fields with the given values", async () => {
		await renderForm();

		expect(field("first_name").value).toBe("Anna");
		expect(field("last_name").value).toBe("Muster");
		expect(field("date_of_birth").value).toBe("1980-01-02");
		expect(field("sex").value).toBe("f");
		expect(field("primary_hospital_id").value).toBe("05687261");
	});

	it("labels the fields in the language of the app and marks them as required", async () => {
		await renderForm({ lng: "de" });

		for (const label of ["Vorname", "Nachname", "Geburtsdatum", "Geschlecht", "PIZ"]) {
			expect((screen.getByLabelText(new RegExp(`^${label}`)) as HTMLInputElement).required).toBe(true);
		}
		expect(screen.getByTestId(patientTestIds.formSave).textContent).toBe("Speichern");
		expect(screen.getByTestId(patientTestIds.formCancel).textContent).toBe("Abbrechen");
	});

	it("offers the sex as words and, while none is chosen, a request to choose", async () => {
		await renderForm({ values: emptyPatientFormValues });

		const options = [...field("sex").querySelectorAll("option")].map((option) => [option.value, option.textContent]);
		expect(options).toEqual([
			["", "Please choose"],
			["m", "male"],
			["f", "female"],
			["u", "unknown"],
		]);
	});

	it("shows no error before the user tried to save", async () => {
		await renderForm({ values: emptyPatientFormValues });

		expect(screen.queryAllByTestId(/^patient\.form-error\./)).toHaveLength(0);
	});

	it("does not save an invalid form and shows every error", async () => {
		const { onSubmit } = await renderForm({ values: emptyPatientFormValues });

		save();

		expect(onSubmit).not.toHaveBeenCalled();
		expect(error("first_name")).toBe("This field is required");
		expect(error("last_name")).toBe("This field is required");
		expect(error("date_of_birth")).toBe("This field is required");
		expect(error("sex")).toBe("This field is required");
		expect(error("primary_hospital_id")).toBe("This field is required");
	});

	it("explains a PIZ that does not have 8 digits and a date of birth in the future", async () => {
		await renderForm();
		type("primary_hospital_id", "123");
		type("date_of_birth", "2999-01-01");

		save();

		expect(error("primary_hospital_id")).toBe("The PIZ has 8 digits");
		expect(error("date_of_birth")).toBe("The date of birth must not be in the future");
	});

	it("shows the error of a field as soon as the user leaves it", async () => {
		await renderForm();
		type("first_name", "");

		fireEvent.blur(field("first_name"));

		expect(error("first_name")).toBe("This field is required");
		expect(error("last_name")).toBeUndefined();
	});

	it("shows the error of a field while the user types, but not of fields not yet touched", async () => {
		await renderForm({ values: emptyPatientFormValues });

		type("primary_hospital_id", "123");

		expect(error("primary_hospital_id")).toBe("The PIZ has 8 digits");
		expect(error("first_name")).toBeUndefined();
	});

	it("hints with a banner that the form has errors when saving is tried, and the banner goes away by itself", async () => {
		await renderForm({ values: emptyPatientFormValues });

		save();
		save();

		const shown = banners.getSnapshot();
		expect(shown).toHaveLength(1);
		expect(shown[0].request.severity).toBe("warning");
		expect(shown[0].request.message).toBe("Please check the marked fields");
		expect(shown[0].request.autoHideMs).toBeGreaterThan(0);
	});

	it("shows no banner when the form is valid", async () => {
		await renderForm();

		save();

		expect(banners.getSnapshot()).toHaveLength(0);
	});

	it("takes the error away when the field is corrected", async () => {
		await renderForm();
		type("first_name", "");
		fireEvent.blur(field("first_name"));

		type("first_name", "Anne");

		expect(error("first_name")).toBeUndefined();
	});

	it("takes only digits into the PIZ", async () => {
		await renderForm({ values: emptyPatientFormValues });

		type("primary_hospital_id", "12a 3-4");

		expect(field("primary_hospital_id").value).toBe("1234");
	});

	it("saves a valid form with the typed values", async () => {
		const { onSubmit } = await renderForm();
		type("first_name", "Anne");
		type("sex", "u");

		save();

		await waitFor(() => expect(onSubmit).toHaveBeenCalledWith({ ...initial, first_name: "Anne", sex: "u" }));
	});

	it("cannot be saved twice while it is saving", async () => {
		let finish = () => {};
		const { onSubmit } = await renderForm({ onSubmit: () => new Promise<void>((resolve) => (finish = resolve)) });

		save();
		await waitFor(() => expect((screen.getByTestId(patientTestIds.formSave) as HTMLButtonElement).disabled).toBe(true));
		save();
		finish();

		expect(onSubmit).toHaveBeenCalledTimes(1);
		await waitFor(() => expect((screen.getByTestId(patientTestIds.formSave) as HTMLButtonElement).disabled).toBe(false));
	});

	it("is saveable again after saving failed, with the typed values kept", async () => {
		const { onSubmit } = await renderForm({ onSubmit: () => Promise.reject(new Error("no")) });
		type("first_name", "Anne");

		save();
		await waitFor(() => expect((screen.getByTestId(patientTestIds.formSave) as HTMLButtonElement).disabled).toBe(false));

		expect(onSubmit).toHaveBeenCalledTimes(1);
		expect(field("first_name").value).toBe("Anne");
	});

	it("cancels through the cancel button", async () => {
		const { onCancel, onSubmit } = await renderForm();

		fireEvent.click(screen.getByTestId(patientTestIds.formCancel));

		expect(onCancel).toHaveBeenCalledTimes(1);
		expect(onSubmit).not.toHaveBeenCalled();
	});

	it("tells whether it differs from the given values, also when a change is undone", async () => {
		const { onDirtyChange } = await renderForm();
		expect(onDirtyChange).toHaveBeenLastCalledWith(false);

		type("last_name", "Muster2");
		expect(onDirtyChange).toHaveBeenLastCalledWith(true);

		type("last_name", "Muster");
		expect(onDirtyChange).toHaveBeenLastCalledWith(false);
	});
});
