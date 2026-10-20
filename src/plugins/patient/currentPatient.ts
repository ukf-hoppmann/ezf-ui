import type { Patient } from "./types";

/** The name of the context parameter that carries the PIZ of the current patient. */
export const pizParameter = "piz";

/** The state of the current patient. */
export type CurrentPatient =
	/** No `piz` in the address. */
	| { status: "none" }
	| { status: "loading" }
	| { status: "found"; patient: Patient }
	/** No patient has this PIZ. */
	| { status: "notFound" }
	/** The request failed, or several patients have this PIZ. */
	| { status: "error" };

export type CurrentPatientStatus = CurrentPatient["status"];
