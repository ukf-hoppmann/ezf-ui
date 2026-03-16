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
import { LockTwoTone, RemoveCircle } from "@mui/icons-material";
import { Chip, Grid, IconButton, TextField, Tooltip } from "@mui/material";
import { setFormField } from "../../../../Redux/Api/PatientManager/PatientManagerSlice";
import { IForm, IFormField, IProcess } from "../../../../Redux/Entities/ProcessManagerEntities";
import { useAppDispatch } from "../../../../Redux/ReduxStore";
import { UpdateFieldValueProps } from "../../../PatientManager/DetailView/ProcessManager/FieldComponents/FlexibleTypeFields";
import { GetFieldIcon } from "../../ProcessBuilderHelper/IconChooser";
import { MoveToFormButton } from "../EditorMoveToFormButton";
import { EditorChooseEnumOptions } from "./EditorChooseEnumOptions";
import { BasePreviewField } from "./BasePreviewField";
import { FormRecursionEdit } from "./RecursiveFormFieldOptions";


interface PreviewFormFieldsProps {
    processTemplate: IProcess
    curForm: IForm 
    persistField?: (newField: IFormField) => void;
    updateFieldValue?: (props: UpdateFieldValueProps) => void;
    removeField: (removeField: IFormField) => void
    moveFieldToForm: (newFormId: string, origFormId: string, curField: IFormField) => void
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
        <Grid container spacing={2} aria-label="Form Fields">
            {props.curForm?.form_fields?.map((curField) => 
                (curField.active === true || curField.active === null) ? 
                    
                    <Grid size={12} key={curField.field_id}>
                        <PreviewField
                            processTemplate={props.processTemplate}
                            curField={curField}
                            curForm={props.curForm}
                            persistField={persistField}
                            removeField={props.removeField}
                            moveFieldToForm={props.moveFieldToForm}

                            {...(props.updateFieldValue ? { updateFieldValue: props.updateFieldValue } : {})}
                        />
                    </Grid>
                    : null
            )}
        </Grid>
    )
}


interface PreviewFieldProps {
    processTemplate: IProcess
    curForm: IForm
    curField: IFormField
    persistField: (newField: IFormField) => void;
    updateFieldValue?: (props: UpdateFieldValueProps) => void;
    removeField: (removeField: IFormField) => void
    moveFieldToForm: (newFormId: string, origFormId: string, curField: IFormField) => void
}

const PreviewField = (props: PreviewFieldProps) => {
    
    const { curField, persistField, removeField, processTemplate, curForm, moveFieldToForm, updateFieldValue } = props

    // DnD kit requirements
    const {attributes, listeners, setNodeRef, transform, transition: sortableTransition} = useSortable({
        id: curField.field_id,
        data: curField
    })

    
    const BasePreview = () => (
        <BasePreviewField
            curField={curField}
            persistField={persistField}
            removeField={removeField}
            processTemplate={processTemplate}
            curForm={curForm}
            moveFieldToForm={moveFieldToForm}
            {...(updateFieldValue ? { updateFieldValue: updateFieldValue } : {})}
        />
    )

    const EnumOptionsPreview = () => (
        curField.field_type === 'enum' ?
            <EditorChooseEnumOptions
                curField={curField}
                persistField={persistField}
            />
        : null
    )


    const RecursiveFormPreview = () => (
        curField.field_type === 'form' ?
            <FormRecursionEdit />
        : null
    )

    console.log(curField);
    



    return (
         <div ref={setNodeRef} style={{transform: CSS.Translate.toString(transform), transition: sortableTransition}} {...attributes}>
            <Grid container spacing={0.1} alignItems={'center'}>
                
                {/* Reorder */}
                <Grid >
                    <Tooltip title="Klick and drag to reorder this field" arrow>
                        <div {...listeners}>
                            <GetFieldIcon fieldType={curField.field_type} />
                        </div>
                    </Tooltip>
                </Grid>


                <BasePreview />

                <EnumOptionsPreview />

                <RecursiveFormPreview />



                
            </Grid>
        </div>

    )


}









