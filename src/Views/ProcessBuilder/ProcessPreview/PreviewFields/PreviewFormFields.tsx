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
import { RemoveCircle } from "@mui/icons-material";
import EditIcon from '@mui/icons-material/Edit';
import { Grid2, IconButton } from "@mui/material";
import { IConfirmationModalInfo } from "../../../../Redux/Entities/ModalEntities";
import { IForm, IFormField } from "../../../../Redux/Entities/ProcessManagerEntities";
import { confirmationModalThunkWithBody } from "../../../../Redux/LoggingAndUserinteractions/ModalThunk";
import { setFormField } from "../../../../Redux/PatientManager/PatientManagerSlice";
import { useAppDispatch } from "../../../../Redux/ReduxStore";
import FlexibleTypeField, { UpdateFieldValueProps } from "../../../PatientManager/PatientDetail/ProcessManager/FieldComponents/FlexibleTypeFields";
import { NewEnumFieldChoice, NewFieldBaseChoices } from "../../ElementChooser/ModalChoices";
import { useDraggable } from "@dnd-kit/core";


interface PreviewFormFieldsProps {
    curForm: IForm | null
    persistField?: (newField: IFormField) => void;
    updateFieldValue?: (props: UpdateFieldValueProps) => void;
    removeField: (removeField: IFormField) => void
}


// Preview of the entire form field
// if a field has active state of false skip that field

export default function PreviewFormFields(props: PreviewFormFieldsProps) {

    const dispatch = useAppDispatch()
    const defaultPersistField = (newField: IFormField, ) => {
        dispatch(setFormField(newField))
    }
    const persistField = props.persistField || defaultPersistField
    
    
    return (
        <Grid2 container spacing={2} aria-label="Form Fields">
            {props.curForm?.form_fields?.map((curField) => 
                curField.active ? 
                    <Grid2 size={12} key={curField.field_id}>
                            <PreviewFields
                            curField={curField}
                            persistField={persistField}
                            removeField={props.removeField}
                            {...(props.updateFieldValue ? { updateFieldValue: props.updateFieldValue } : {})}
                        />
                    </Grid2>
                    : null
            )}
        </Grid2>
    )
}









// Preview of the single form fields
// enhance fields with buttons for deleting and editing these fields

interface PreviewFieldProps {
    curField: IFormField
    persistField: (newField: IFormField) => void;
    updateFieldValue?: (props: UpdateFieldValueProps) => void;
    removeField: (removeField: IFormField) => void
}
function PreviewFields(props: PreviewFieldProps) {
    const { curField, persistField, removeField } = props
    const dispatch = useAppDispatch()


    const {attributes: draggableAttributes, listeners: draggableListeners, setNodeRef: setDraggableNodeRef, transform: draggableTransform} = useDraggable({
        id: 'SortFieldToFormDraggable' + curField.field_id,
        data: curField
    })


    const {attributes: sortableAttributes, listeners: sortableListeners, setNodeRef: setSortableNodeRef, transform: sortableTransform, transition: sortableTransition} = useSortable({
        id: curField.field_id,
        data: curField
    })

    

    const setCombinedRef = (node: HTMLElement | null) => {
        setDraggableNodeRef(node);
        setSortableNodeRef(node);
    };

    // Merge attributes & listeners
    const attributes = { ...draggableAttributes, ...sortableAttributes };
    const listeners = { ...draggableListeners, ...sortableListeners };

    // Prefer the sortable transform when sorting; fall back to draggable
    const transform = sortableTransform ?? draggableTransform;




    const onEditButtonClick = async (): Promise<void> => {
        const confirmationObject = {
            modalHeader: "Edit field",
            alertType: undefined,
        } as IConfirmationModalInfo
        
        let modalBody
        switch (curField.field_type){
            case "enum":
                modalBody = NewEnumFieldChoice
                break
                
            default:
                modalBody = NewFieldBaseChoices
        }

        const response = await dispatch(confirmationModalThunkWithBody(confirmationObject, modalBody, curField))
        if (response.buttonSelection) {
            persistField(response.data)
        }
    }



    return (
        <div ref={setCombinedRef} style={{transform: CSS.Translate.toString(transform), transition: sortableTransition}} {...attributes}>
            <Grid2 container spacing={0.1} alignItems={'center'}>
                <Grid2>
                    <IconButton
                        children={<RemoveCircle fontSize="large"/>}
                        onClick={() => removeField(curField)}
                    />
                </Grid2>

                <Grid2>
                    <IconButton
                        onClick={onEditButtonClick}
                        children={<EditIcon fontSize="large"/>}
                        // size="large"
                    />
                </Grid2>

                <Grid2 flexGrow={1}>
                    <div {...listeners}>
                        <FlexibleTypeField
                            field={curField}
                            persistField={persistField}
                            {...(props.updateFieldValue ? { updateFieldValue: props.updateFieldValue } : {})}
                        />
                    </div>
                </Grid2>
 
                <Grid2 size={0.5} />
 
            </Grid2>
        </div>
    )
}