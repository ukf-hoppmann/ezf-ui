import { screen } from "@testing-library/react";
import { processBuilderTestIds as ids } from "../../src/plugins/process-builder";
import { mouseDrag } from "./dndActions";

/**
 * Drags the building block „Formular“ to the end of the list of the fields of
 * the shown form: a subform field is added there. Needs `stubDndLayout`.
 */
export async function dropFormBlockOnList() {
	const end = screen.getByTestId(ids.fieldListEnd).getBoundingClientRect();
	await mouseDrag(screen.getByTestId(ids.addItem("form")), [
		[650, 200],
		[640, 190],
		[end.left + 50, end.top + 20],
	]);
}
