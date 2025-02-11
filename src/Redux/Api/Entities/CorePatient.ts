export interface Identifier {
    id: string;
    identifierType: string;
}

export interface PatientCore {
    id: string;
    first_name: string;
    last_name: string;
    sex: "Male" | "Female";
    identifiers: Identifier[];
}

