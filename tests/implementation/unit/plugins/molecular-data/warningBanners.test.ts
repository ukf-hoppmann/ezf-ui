import { describe, expect, it } from "vitest";
import { warningBanners } from "../../../../../src/plugins/molecular-data/state/warningBanners";
import type { SnvWarning } from "../../../../../src/plugins/molecular-data/types";

const warning = (code: string, patient: string | null = null, message = `message of ${code}`): SnvWarning => ({
	code,
	patient_id: patient,
	analysis_id: patient ? "a1" : null,
	message,
});

describe("warningBanners", () => {
	it("gives nothing for no warnings", () => {
		expect(warningBanners([])).toEqual({ banners: [], logOnly: [] });
	});

	it("gives one analysis banner per state, however many patients have the warning", () => {
		const result = warningBanners([warning("TEMPORARY_ANALYSIS_AUTO_SELECTION", "p1"), warning("TEMPORARY_ANALYSIS_AUTO_SELECTION", "p2")]);
		expect(result.banners).toEqual([{ kind: "analysis" }]);
	});

	it("does not show the text of the backend for the analysis warning", () => {
		const result = warningBanners([warning("TEMPORARY_ANALYSIS_AUTO_SELECTION", "p1", "text of the backend")]);
		expect(JSON.stringify(result)).not.toContain("text of the backend");
	});

	it("shows the annotation mismatch with the message of the backend, without a patient", () => {
		const result = warningBanners([warning("GENERAL_ANNOTATION_MISMATCH", null, "Bei 12 Varianten weichen allgemeine Annotationen ab.")]);
		expect(result.banners).toEqual([{ kind: "mismatch", message: "Bei 12 Varianten weichen allgemeine Annotationen ab." }]);
	});

	it("gives one mismatch banner even if the backend sent it twice", () => {
		const result = warningBanners([warning("GENERAL_ANNOTATION_MISMATCH", null, "first"), warning("GENERAL_ANNOTATION_MISMATCH", null, "second")]);
		expect(result.banners).toEqual([{ kind: "mismatch", message: "first" }]);
	});

	it("keeps the empty list of patient-specific annotations out of the banners and names it for the log", () => {
		const result = warningBanners([warning("PATIENT_SPECIFIC_ANNOTATIONS_EMPTY")]);
		expect(result).toEqual({ banners: [], logOnly: ["PATIENT_SPECIFIC_ANNOTATIONS_EMPTY"] });
	});

	it("ignores codes it does not know", () => {
		expect(warningBanners([warning("SOMETHING_NEW", "p1")])).toEqual({ banners: [], logOnly: [] });
	});

	it("keeps the order: analysis first, then mismatch", () => {
		const result = warningBanners([warning("GENERAL_ANNOTATION_MISMATCH", null, "m"), warning("TEMPORARY_ANALYSIS_AUTO_SELECTION", "p1")]);
		expect(result.banners.map((banner) => banner.kind)).toEqual(["analysis", "mismatch"]);
	});
});
