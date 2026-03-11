import { IForm, IFormField } from "../../../../../Redux/Entities/ProcessManagerEntities"
import { AppDispatch } from "../../../../../Redux/ReduxStore"
import { fetchFormBuilder } from "../../../../Basics/FunctionalElements/TemplateLoader"




interface IFormRecursionFieldProps {
    field: IFormField
    persistField: (field: IFormField) => void
}


export default function FormRecursionField(props: IFormRecursionFieldProps) {

    // const { field, persistField } = props

    // const [open, setOpen] = React.useState(false)


    return (
        <>
            <h1>Form Recursion Field - Not Implemented</h1>
        </>
    )




}









interface IfetchNextFormProps {
    dispatch: AppDispatch
    field: IFormField
    pid: string
}
function fetchNextForm(props: IfetchNextFormProps): Promise<IForm | undefined> {

    const { dispatch, field, pid } = props
    return fetchFormBuilder({
        template: false,
        pid: pid,
        fid: field.field_options?.[0]?.option ?? "",
        includeInactives: false
    }, dispatch)


}


