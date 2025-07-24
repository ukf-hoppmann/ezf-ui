import { Grid2 } from "@mui/material"
import { IForm, IFormField } from "../../../../../Redux/Entities/ProcessManagerEntities"
import { setFormField } from "../../../../../Redux/PatientManager/PatientManagerSlice"
import { useAppDispatch } from "../../../../../Redux/ReduxStore"
import FlexibleTypeField, { UpdateFieldValueProps } from "../FieldComponents/FlexibleTypeFields"



interface FormFieldsProps {
    curForm: IForm | null
    persistField?: (newField: IFormField) => void;
    updateFieldValue?: (props: UpdateFieldValueProps) => void;   
}


export default function FormFields(props: FormFieldsProps) {
    
    const dispatch = useAppDispatch()
    const defaultPersistField = (newField: IFormField, ) => {
        dispatch(setFormField(newField))
    }
    const persistField = props.persistField || defaultPersistField


    console.log("Update Field Value Props:", props.updateFieldValue);
    console.log(Boolean(props.updateFieldValue));


    return (
        <Grid2 container spacing={2} aria-label="Form Fields">
            {props.curForm?.form_fields?.map((curField) => (
                <Grid2 size={12} key={curField.field_id}>
                    <FlexibleTypeField
                        field={curField}
                        persistField={persistField}
                        {...(props.updateFieldValue ? { updateFieldValue: props.updateFieldValue } : {})}
                    />
                </Grid2>
            ))}
        </Grid2>
    )
}

