export interface Identifier {
    value: string;
    type: string;
}

export interface PatientCore {
    id: string;
    first_name: string;
    last_name: string;
    sex: "Male" | "Female";
    identifiers: Identifier[];
}

