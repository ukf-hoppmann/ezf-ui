import { IFormField, IPatient } from "../ProcessManagerEntities";

export interface IPatientByProcess {
    patient: IPatient
    fieldsByForm: IFieldByForm[]
}


export interface IFieldByForm {
    form_id: string
    fields: IFormField[]
}