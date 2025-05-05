export class IIdentifier {
    value: string = '';
    type: string = '';
}

export class IPatientCore {
    id?: string = '';
    first_name: string = '';
    last_name: string = '';
    birth_date: string = '';
    sex: "m" | "f" | "u" = 'u';
    identifiers: IIdentifier[] = [];
}

