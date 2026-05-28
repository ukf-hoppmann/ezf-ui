import { v4 as uuidv4, v4 } from "uuid";

export class IIdentifier {
    value: string;
    type: string;

    constructor() {
        this.value = '';
        this.type = '';
    }
}



export interface IPatientCore {
    id: string;
    first_name: string;
    last_name: string;
    date_of_birth: string;
    sex: "m" | "f" | "u";
    primary_hospital_id: string;
    identifiers: IIdentifier[];
}

export function newPatientCore(): IPatientCore {
    return {
        id: uuidv4(),
        first_name: '',
        last_name: '',
        date_of_birth: '',
        sex: 'u',
        primary_hospital_id: '',
        identifiers: [],
    };
}