import { Grid2 } from "@mui/material"
import { IForm, IFormField } from "../../../../../Redux/Entities/ProcessManagerEntities"
import { setFormField } from "../../../../../Redux/PatientManager/PatientManagerSlice"
import { useAppDispatch } from "../../../../../Redux/ReduxStore"
import FlexibleTypeField from "../FieldComponents/FlexibleTypeFields"



interface FormFieldsProps {
    curForm: IForm | null
}


export default function FormFields(props: FormFieldsProps) {
    // const [errorEntryList, setErrorEntryList] = React.useState<string[]>([])
    const dispatch = useAppDispatch()
    const persistField = (newField: IFormField, ) => {
        dispatch(setFormField(newField))
    }

    return (
        <Grid2 container spacing={2} aria-label="Form Fields">
            {props.curForm?.form_fields?.map((curField) => (
                <Grid2 size={12} key={curField.field_id}>
                    <FlexibleTypeField field={curField} persistField={persistField} />
                </Grid2>
            ))}
        </Grid2>
    )
}

