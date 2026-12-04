import { act, cleanup, waitFor } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { plugin } from "../../../../../src/plugins/process-manager";
import { useUniqueValues, type UniqueValues } from "../../../../../src/plugins/process-manager/form/useUniqueValues";
import type { FakeAnswer } from "../../../../helpers/fakeBackend";
import { activePlugin } from "../../../../helpers/fakePlugins";
import { jsonAnswer, renderWithPatient } from "../../../../helpers/patientHost";
import { field, option } from "../../../../helpers/processManagerForms";

const unique = field("fld-1", "str", { field_options: [option("unique_fieldvalue")] });
const plain = field("fld-2", "str");
const params = (request: Request) => new URL(request.url).searchParams.get("param");

async function renderUnique(answers: Record<string, FakeAnswer>, formValueId: string | null = "v-1") {
	let latest!: UniqueValues;
	function Probe() {
		latest = useUniqueValues("f-1", formValueId ?? undefined);
		return null;
	}
	const host = await renderWithPatient(<Probe />, { answers, otherPlugins: [activePlugin("process-manager", plugin, ["processes"])] });
	return { ...host, current: () => latest };
}
const taken = (current: () => UniqueValues) => current().takenValues(unique);

describe("useUniqueValues", () => {
	afterEach(cleanup);

	it("loads the values of a unique field when the user enters it, once", async () => {
		const { current, requests } = await renderUnique({ "/getFieldExtension": () => jsonAnswer({ unique_field_values: ["x", "y"] }) });

		act(() => current().onFieldFocus(unique));
		await waitFor(() => expect(taken(current)).toEqual(["x", "y"]));
		act(() => current().onFieldFocus(unique));

		expect(requests).toHaveLength(1);
		expect(params(requests[0]!)).toBe("fieldId=fld-1&formId=f-1&optionNames=unique_fieldvalue&formValueId=v-1");
	});

	it("does not load anything for a field that is not unique, and knows no taken values for it", async () => {
		const { current, requests } = await renderUnique({ "/getFieldExtension": () => jsonAnswer({ unique_field_values: ["x"] }) });

		act(() => current().onFieldFocus(plain));

		expect(requests).toHaveLength(0);
		expect(current().takenValues(plain)).toEqual([]);
	});

	it("loads the values of a form that is not saved yet, without formValueId", async () => {
		const { current, requests } = await renderUnique({ "/getFieldExtension": () => jsonAnswer({ unique_field_values: ["x"] }) }, null);

		act(() => current().onFieldFocus(unique));

		await waitFor(() => expect(taken(current)).toEqual(["x"]));
		expect(params(requests[0]!)).toBe("fieldId=fld-1&formId=f-1&optionNames=unique_fieldvalue");
	});

	it("knows no taken values when loading fails, and tries again the next time the field is entered", async () => {
		let fail = true;
		const { current, requests } = await renderUnique({ "/getFieldExtension": () => (fail ? new Response(null, { status: 500 }) : jsonAnswer({ unique_field_values: ["x"] })) });

		act(() => current().onFieldFocus(unique));
		await waitFor(() => expect(requests).toHaveLength(1));
		expect(taken(current)).toEqual([]);

		fail = false;
		act(() => current().onFieldFocus(unique));

		await waitFor(() => expect(taken(current)).toEqual(["x"]));
		expect(requests).toHaveLength(2);
	});

	it("drops the loaded values on reset and loads them anew the next time", async () => {
		const { current, requests } = await renderUnique({ "/getFieldExtension": () => jsonAnswer({ unique_field_values: ["x"] }) });
		act(() => current().onFieldFocus(unique));
		await waitFor(() => expect(taken(current)).toEqual(["x"]));

		act(() => current().reset());
		expect(taken(current)).toEqual([]);
		act(() => current().onFieldFocus(unique));

		await waitFor(() => expect(taken(current)).toEqual(["x"]));
		expect(requests).toHaveLength(2);
	});

	it("ignores an answer that arrives after a reset, because it may predate the save", async () => {
		let release!: () => void;
		const gate = new Promise<void>((resolve) => (release = resolve));
		const { current, requests } = await renderUnique({
			"/getFieldExtension": async () => {
				await gate;
				return jsonAnswer({ unique_field_values: ["old"] });
			},
		});
		act(() => current().onFieldFocus(unique));
		await waitFor(() => expect(requests).toHaveLength(1));

		act(() => current().reset());
		release();
		await new Promise((resolve) => setTimeout(resolve, 20));

		expect(taken(current)).toEqual([]);
	});
});
