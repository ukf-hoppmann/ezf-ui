/** An identifier of a patient besides the PIZ. */
export interface PatientIdentifier {
	value: string;
	type: string;
}

/** A patient as the backend delivers it; the field names follow the backend and are not renamed. */
export interface Patient {
	/** Internal id (UUID); the key for backend calls of other plugins. */
	id: string;
	first_name: string;
	last_name: string;
	date_of_birth: string;
	sex: "m" | "f" | "u";
	/** The PIZ; it stands in the URL as the context parameter `piz`. */
	primary_hospital_id: string;
	identifiers: PatientIdentifier[];
}
