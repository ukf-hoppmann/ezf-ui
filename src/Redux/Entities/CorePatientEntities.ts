
export interface IIdentifier {
    value: string;
    type: string;
}

export function newIdentifier(): IIdentifier {
    return {
        value: '',
        type: '',
    };
}


export interface IPatientCore {
    id: string;
    first_name: string;
    last_name: string;
    birth_date: string;
    sex: "m" | "f" | "u";
    hospital_identifier: string;
    identifiers: IIdentifier[];
}

export function newPatientCore(): IPatientCore {
    return {
        id: '',
        first_name: '',
        last_name: '',
        birth_date: '',
        sex: 'u',
        hospital_identifier: '',
        identifiers: [],
    };
}