import { IError } from "../ModalEntities"
import { IForm } from "../ProcessManagerEntities"


export interface IApiBaseResponse {
    error: IError
}


export interface IApiFormResponse extends IApiBaseResponse {
    form: IForm
}