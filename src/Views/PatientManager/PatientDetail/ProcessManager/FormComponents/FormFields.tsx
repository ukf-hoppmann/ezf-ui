import { Grid2 } from "@mui/material"
import { IForm, IFormField } from "../../../../../Redux/Entities/ProcessManagerEntities"
import { setFormField } from "../../../../../Redux/PatientManager/PatientManagerSlice"
import { useAppDispatch } from "../../../../../Redux/ReduxStore"
import FlexibleTypeField, { UpdateFieldValueProps } from "../FieldComponents/FlexibleTypeFields"
import { useDraggable } from "@dnd-kit/core"
import { CSS } from "@dnd-kit/utilities"



interface FormFieldsProps {
    curForm: IForm | null
    persistField?: (newField: IFormField) => void;
    updateFieldValue?: (props: UpdateFieldValueProps) => void;
    draggable?: boolean
}


export default function FormFields(props: FormFieldsProps) {
    
    const dispatch = useAppDispatch()
    const defaultPersistField = (newField: IFormField, ) => {
        dispatch(setFormField(newField))
    }
    const persistField = props.persistField || defaultPersistField


    return (
        <Grid2 container spacing={2} aria-label="Form Fields">
            {props.curForm?.form_fields?.map((curField) => (
               <Grid2 size={12} key={curField.field_id}>
               <FlexField 
                    key={curField.field_id}
                    curField={curField}
                    persistField={persistField}
                    {...(props.updateFieldValue ? { updateFieldValue: props.updateFieldValue } : {})}
                    {...(props.draggable ? { draggable: true } : {})}
               />
               </Grid2>
            ))}
        </Grid2>
    )
}




interface FlexFieldProps {
    curField: IFormField
    persistField: (newField: IFormField) => void;
    updateFieldValue?: (props: UpdateFieldValueProps) => void;
    draggable?: boolean
}

function FlexField(props: FlexFieldProps) {

    const { curField, persistField } = props

    const {attributes, listeners, setNodeRef, transform} = useDraggable({
        id: curField.field_id,
        data: curField,
    })

    const field = () => {
        return (
            <FlexibleTypeField
                field={curField}
                persistField={persistField}
                {...(props.updateFieldValue ? { updateFieldValue: props.updateFieldValue } : {})}
            />
        )}

    return (
        props.draggable ? (
            <div ref={setNodeRef} {...listeners} {...attributes} style={{transform: CSS.Translate.toString(transform)}}>
                {field()}
            </div>)
        : field()
    )
}
