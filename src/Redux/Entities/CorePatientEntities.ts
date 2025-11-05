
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
    date_of_birth: Date;
    sex: "m" | "f" | "u";
    primary_hospital_id: string;
    identifiers: IIdentifier[];
}

export function newPatientCore(): IPatientCore {
    return {
        id: '',
        first_name: '',
        last_name: '',
        date_of_birth: new Date(NaN),
        sex: 'u',
        primary_hospital_id: '',
        identifiers: [],
    };
}