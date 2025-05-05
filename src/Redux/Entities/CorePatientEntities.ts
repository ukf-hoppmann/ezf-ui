export interface IIdentifier {
    value: string;
    type: string;
}

export interface IPatientCore {
    id?: string;
    first_name: string;
    last_name: string;
    birth_date: string;
    sex: "m" | "f" | "u";
    identifiers: IIdentifier[];
}

