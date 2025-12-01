// export interface IIdentifier {
//     value: string;
//     type: string;
// }

// export function newIdentifier(): IIdentifier {
//     return {
//         value: '',
//         type: '',
//     };
// }



export class IIdentifier {
    value: string;
    type: string;

    constructor() {
        this.value = '';
        this.type = '';
    }
}


// export class IPatientCore {
//     id: string;
//     first_name: string;
//     last_name: string;
//     date_of_birth: string;
//     sex: "m" | "f" | "u";
//     primary_hospital_id: string;
//     identifiers: IIdentifier[];

//     constructor() {
//         this.id = '';
//         this.first_name = '';
//         this.last_name = '';
//         this.date_of_birth = '';
//         this.sex = 'u';
//         this.primary_hospital_id = '';
//         this.identifiers = [];
//     }
// }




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
        id: '',
        first_name: '',
        last_name: '',
        date_of_birth: '',
        sex: 'u',
        primary_hospital_id: '',
        identifiers: [],
    };
}