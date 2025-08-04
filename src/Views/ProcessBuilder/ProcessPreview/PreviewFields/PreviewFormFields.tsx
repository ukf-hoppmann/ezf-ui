/**
 * Renders a preview of form fields for a given form, allowing for field value updates and persistence.
 *
 * @component
 * @param {PreviewFormFieldsProps} props - The props for the PreviewFormFields component.
 * @param {IForm | null} props.curForm - The current form object containing form fields to preview.
 * @param {(newField: IFormField) => void} [props.persistField] - Optional callback to persist changes to a form field.
 * @param {(props: UpdateFieldValueProps) => void} [props.updateFieldValue] - Optional callback to update the value of a form field.
 * @returns {JSX.Element} The rendered preview of form fields.
 */

/**
 * Renders a single preview field with drag-and-drop support, label editing, and flexible field type rendering.
 *
 * @component
 * @param {PreviewFieldProps} props - The props for the PreviewFields component.
 * @param {IFormField} props.curField - The current form field to render.
 * @param {(newField: IFormField) => void} props.persistField - Callback to persist changes to the form field.
 * @param {(props: UpdateFieldValueProps) => void} [props.updateFieldValue] - Optional callback to update the value of the form field.
 * @returns {JSX.Element} The rendered preview field.
 */

import { useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { DragIndicator } from "@mui/icons-material";
import EditIcon from '@mui/icons-material/Edit';
import { Grid2, Icon, IconButton, Stack } from "@mui/material";
import { IForm, IFormField } from "../../../../Redux/Entities/ProcessManagerEntities";
import { setFormField } from "../../../../Redux/PatientManager/PatientManagerSlice";
import { useAppDispatch } from "../../../../Redux/ReduxStore";
import FlexibleTypeField, { UpdateFieldValueProps } from "../../../PatientManager/PatientDetail/ProcessManager/FieldComponents/FlexibleTypeFields";
import { confirmationModalThunkWithBody } from "../../../../Redux/LoggingAndUserinteractions/ModalThunk";
import { IConfirmationModalInfo } from "../../../../Redux/Entities/ModalEntities";
import { NewFieldBaseChoices } from "../../ElementChooser/ModalChoices";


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
    const dispatch = useAppDispatch()

    const {attributes, listeners, setNodeRef, transform, transition} = useSortable({
        id: curField.field_id,
        data: curField
    })


    const onEditButtonClick = async (e: React.MouseEvent): Promise<void> => {
        const confirmationObject = {
            userMessage: "Please enter specifications",
            alertType: undefined,
            modalHeader: "Edit field"
        } as IConfirmationModalInfo

        const response = await dispatch(confirmationModalThunkWithBody(confirmationObject, NewFieldBaseChoices, curField))
        console.log(curField);
    }



    return (
        <div ref={setNodeRef} style={{transform: CSS.Translate.toString(transform), transition}} {...attributes}>
            <Grid2 container spacing={2} alignItems={'center'}>
                <Grid2>
                    <DragIndicator 
                        sx={{height: '100%'}}
                        fontSize="large"
                        {...listeners}
                    />
                </Grid2>
                
                <Grid2>
                    <IconButton
                        onClick={onEditButtonClick}
                        size="large"
                    >
                        <EditIcon />
                    </IconButton>
                </Grid2>

                <Grid2 flexGrow={1}>
                    <FlexibleTypeField
                        field={curField}
                        persistField={persistField}
                        {...(props.updateFieldValue ? { updateFieldValue: props.updateFieldValue } : {})}
                    />
                </Grid2>
 
                <Grid2 size={0.5} />
 
            </Grid2>
        </div>
    )
}