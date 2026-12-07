import { act, cleanup, fireEvent, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { usePatientActions } from "../../../../../src/plugins/patient/usePatientActions";
import { locationTestId, renderWithPatient } from "../../../../helpers/patientHost";
import { activePlugin } from "../../../../helpers/fakePlugins";

type Actions = ReturnType<typeof usePatientActions>;

/** Hands the actions of each render to the test. */
function renderActions(location: string, otherPlugins = [activePlugin("ward", { contextParameters: ["ward"] })]) {
	const seen: Actions[] = [];
	function Probe() {
		seen.push(usePatientActions());
		return null;
	}
	return renderWithPatient(<Probe />, { location, otherPlugins }).then((host) => ({ ...host, seen, latest: () => seen.at(-1)! }));
}
const where = () => screen.getByTestId(locationTestId).textContent;

describe("usePatientActions", () => {
	afterEach(cleanup);

	it("selects a patient: sets piz in the current view, keeps the other context, drops view parameters", async () => {
		const { latest } = await renderActions("/core/overview?ward=2&formId=3");

		act(() => latest().selectPatient("05687261"));

		expect(where()).toBe("/core/overview?ward=2&piz=05687261");
	});

	it("replaces the piz of the patient that is selected", async () => {
		const { latest } = await renderActions("/core/overview?piz=1&ward=2");

		act(() => latest().selectPatient("2"));

		expect(where()).toBe("/core/overview?ward=2&piz=2");
	});

	it("clears the patient: removes piz, keeps the view and the other context", async () => {
		const { latest } = await renderActions("/patient/hub/visit/list?piz=1&ward=2");

		act(() => latest().clearPatient());

		expect(where()).toBe("/patient/hub/visit/list?ward=2");
	});

	it("builds the link to a view with a patient and does not navigate", async () => {
		const { latest } = await renderActions("/core/overview?ward=2");

		const link = latest().linkToPatient({ ownerId: "visit", name: "list" }, "05687261");

		expect(link).toBe("/visit/list?ward=2&piz=05687261");
		expect(where()).toBe("/core/overview?ward=2");
	});

	it("appends view parameters to the link and keeps the context", async () => {
		const { latest } = await renderActions("/core/overview?ward=2&edit=1");

		expect(latest().linkToPatient(undefined, "2", { edit: "1" })).toBe("/core/overview?ward=2&piz=2&edit=1");
		expect(latest().linkToPatient({ ownerId: "visit", name: "list" }, "2", { tab: "x" })).toBe("/visit/list?ward=2&piz=2&tab=x");
	});

	it("drops the view parameters of the address when no view parameters are given", async () => {
		const { latest } = await renderActions("/core/overview?ward=2&edit=1");

		expect(latest().linkToPatient(undefined, "2")).toBe("/core/overview?ward=2&piz=2");
	});

	it("builds the link to the current view when no view is given", async () => {
		const { latest } = await renderActions("/core/overview?piz=1");

		expect(latest().linkToPatient(undefined, "2")).toBe("/core/overview?piz=2");
	});

	it("keeps the functions and the object the same over renderings, also when the address changes", async () => {
		const { latest, seen } = await renderActions("/core/overview?piz=1");
		const first = latest();

		act(() => first.selectPatient("2"));
		act(() => latest().clearPatient());

		expect(seen.length).toBeGreaterThan(1);
		for (const actions of seen) {
			expect(actions).toBe(first);
			expect(actions.selectPatient).toBe(first.selectPatient);
		}
	});

	it("uses the address of the moment of the call, not the one of the first rendering", async () => {
		const { latest } = await renderActions("/core/overview?ward=2");
		const first = latest();

		act(() => first.selectPatient("1"));
		act(() => first.clearPatient());

		expect(where()).toBe("/core/overview?ward=2");
	});

	it("does not need a click: the functions work outside event handlers too", async () => {
		const { latest } = await renderActions("/core/overview");
		fireEvent.click(document.body);

		act(() => latest().selectPatient("7"));

		expect(where()).toBe("/core/overview?piz=7");
	});
});
