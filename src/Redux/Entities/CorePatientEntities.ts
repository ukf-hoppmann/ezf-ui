export interface IIdentifier {
    value: string;
    type: string;
}

export interface IPatientCore {
    id: string;
    first_name: string;
    last_name: string;
    sex: "Male" | "Female" | "Other" | "Unknown";
    identifiers: IIdentifier[];
}

