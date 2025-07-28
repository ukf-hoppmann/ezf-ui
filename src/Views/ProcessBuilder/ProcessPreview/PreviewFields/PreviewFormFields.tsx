import { Grid2, Stack, TextField } from "@mui/material";
import { IForm, IFormField } from "../../../../Redux/Entities/ProcessManagerEntities";
import { setFormField } from "../../../../Redux/PatientManager/PatientManagerSlice";
import { useAppDispatch } from "../../../../Redux/ReduxStore";
import FlexibleTypeField, { UpdateFieldValueProps } from "../../../PatientManager/PatientDetail/ProcessManager/FieldComponents/FlexibleTypeFields";
import { useSortable } from "@dnd-kit/sortable";
import { DragIndicator } from "@mui/icons-material";
import { CSS } from "@dnd-kit/utilities";


interface PreviewFormFieldsProps {
    curForm: IForm | null
    persistField?: (newField: IFormField) => void;
    updateFieldValue?: (props: UpdateFieldValueProps) => void;
}


export default function PreviewFormFields(props: PreviewFormFieldsProps) {

    const dispatch = useAppDispatch()
    const defaultPersistField = (newField: IFormField, ) => {
        dispatch(setFormField(newField))
    }
    const persistField = props.persistField || defaultPersistField


    return (
        <Grid2 container spacing={2} aria-label="Form Fields">
            {props.curForm?.form_fields?.map((curField) => (
               <Grid2 size={11} key={curField.field_id}>
                    <PreviewFields
                        curField={curField}
                        persistField={persistField}
                        // updateFieldValue={updateFieldValue}
                        {...(props.updateFieldValue ? { updateFieldValue: props.updateFieldValue } : {})}
                    />
               </Grid2>
            ))}
        </Grid2>
    )
}


interface PreviewFieldProps {
    curField: IFormField
    persistField: (newField: IFormField) => void;
    updateFieldValue?: (props: UpdateFieldValueProps) => void;
}
function PreviewFields(props: PreviewFieldProps) {
    const { curField, persistField } = props

    const {attributes, listeners, setNodeRef, transform, transition} = useSortable({
        id: curField.field_id,
        data: curField
    })

    const handleLableChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const newField = {...curField, field_label: e.target.value};
        persistField(newField);
    }


    return (
        <div ref={setNodeRef} style={{transform: CSS.Translate.toString(transform), transition}} {...attributes}>
            <Grid2 container>
                <Grid2 size={5}>
                    <Stack direction={'row'}>
                        <DragIndicator {...listeners} fontSize="large"/>
                        <FlexibleTypeField
                            field={curField}
                            persistField={persistField}
                            {...(props.updateFieldValue ? { updateFieldValue: props.updateFieldValue } : {})}
                        />
                    </Stack>
                </Grid2>
 
                <Grid2 size={0.5} />
 
                <Grid2>
                    <TextField
                        size="small"
                        onChange={handleLableChange}
                    />
                </Grid2>
            </Grid2>
        </div>
    )
}