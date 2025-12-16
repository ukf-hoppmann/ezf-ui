import { IPatientCore } from "../CorePatientEntities"
import { IError } from "../ModalEntities"
import { IForm } from "../ProcessManagerEntities"


export interface IApiBaseResponse {
    error: IError
    response: any
}

export interface IApiFormResponse extends IApiBaseResponse {
    form: IForm
}


export interface IApiPatientResponse extends IApiBaseResponse {
    patient: IPatientCore
}


export interface IApiResponse {
    error: IError
    response: any
}