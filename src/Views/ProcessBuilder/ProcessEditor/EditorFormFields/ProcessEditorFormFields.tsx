

/**
 * Props for the PreviewFormFields component.
 * @interface PreviewFormFieldsProps
 * @property {function} [updateFieldValue] - Optional callback to update the value of a form field.
 */

/**
 * Renders a preview of all form fields in the current form template.
 * Skips fields with `active` state set to `false`.
 * @param {PreviewFormFieldsProps} props - Component props.
 * @returns {JSX.Element} The rendered form fields preview.
 */

/**
 * Props for the PreviewField component.
 * @interface PreviewFieldProps
 * @property {IFormField} curField - The form field to preview.
 * @property {function} [updateFieldValue] - Optional callback to update the value of the field.
 */

/**
 * Renders a preview of a single form field, including drag-and-drop functionality.
 * Displays icon, base preview, enum options, and recursive form preview as appropriate.
 * @param {PreviewFieldProps} props - Component props.
 * @returns {JSX.Element} The rendered preview for a single field.
 */

/**
 * Renders the base preview for a form field, with editing capabilities if provided.
 * @param {PreviewFieldProps} props - Component props.
 * @returns {JSX.Element} The rendered base preview field.
 */

/**
 * Renders enum options editor for fields of type 'enum'.
 * @param {PreviewFieldProps} props - Component props.
 * @returns {JSX.Element | null} The rendered enum options editor or null if not applicable.
 */

/**
 * Renders recursive form editor for fields of type 'form'.
 * @param {PreviewFieldProps} props - Component props.
 * @returns {JSX.Element | null} The rendered recursive form editor or null if not applicable.
 */
import { useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { Grid, Tooltip } from "@mui/material";
import { IFormField } from "../../../../Redux/Entities/ProcessManagerEntities";
import { UpdateFieldValueProps } from "../../../PatientManager/DetailView/ProcessManager/FieldComponents/FlexibleTypeFields";
import { GetFieldIcon } from "../../ProcessBuilderHelper/IconChooser";
import { BasePreviewField } from "./BasePreviewField";
import { EditorChooseEnumOptions } from "./EditorChooseEnumOptions";
import { FormRecursionEdit } from "./RecursiveFormFieldOptions";
import { useProcessBuilderContext } from "../../ProcessBuilderContext/ProcessBuilderContext";
import { useTranslation } from "react-i18next";


interface PreviewFormFieldsProps {
    updateFieldValue?: (props: UpdateFieldValueProps) => void;
}


// Preview of the entire form field
// if a field has active state of false skip that field

export function PreviewFormFields(props: PreviewFormFieldsProps) {

    const {curFormTemplate} = useProcessBuilderContext()

    
    return (
        <Grid container spacing={2} aria-label="Form Fields">
            {curFormTemplate?.form_fields?.map((curField: IFormField) => 
                (curField.active === true || curField.active === null) ? 
                    
                    <Grid size={12} key={curField.field_id}>
                        <PreviewField
                            curField={curField}
                            {...(props.updateFieldValue ? { updateFieldValue: props.updateFieldValue } : {})}
                        />
                    </Grid>
                    : null
            )}
        </Grid>
    )
}


interface PreviewFieldProps {
    curField: IFormField
    updateFieldValue?: (props: UpdateFieldValueProps) => void;
}

const PreviewField = (props: PreviewFieldProps) => {
    
    const { curField, updateFieldValue} = props
    const {t} = useTranslation()

    // DnD kit requirements
    const {attributes, listeners, setNodeRef, transform, transition: sortableTransition} = useSortable({
        id: "RearrangeFormFields_" + curField.field_id,
        data: curField
    })

    

    return (
         <div ref={setNodeRef} style={{transform: CSS.Translate.toString(transform), transition: sortableTransition}} {...attributes}>
            <Grid container spacing={0.1} sx={{alignItems: 'center'}}>
                
                {/* Reorder */}
                <Grid >
                    <Tooltip title={t("builder.editorButtons.reorderField.tooltip")} arrow>
                        <div {...listeners}>
                            <GetFieldIcon fieldType={curField.field_type} size="large"/>
                        </div>
                    </Tooltip>
                </Grid>

                <BasePreview curField={curField} updateFieldValue={updateFieldValue} />
        
                <EnumOptionsPreview curField={curField} />

                <RecursiveFormPreview curField={curField} />
                
            </Grid>
        </div>
    )
}




//// Subcomponents for different field types and the base preview with editing capabilities

function BasePreview(props: PreviewFieldProps) {
    const { curField, updateFieldValue } = props
    return (
        <BasePreviewField
            curField={curField}
            {...(updateFieldValue ? { updateFieldValue: updateFieldValue } : {})}
        />
    )
}

function EnumOptionsPreview(props: PreviewFieldProps) {
    const { curField } = props
    return (
        curField.field_type === 'enum' ?
            <EditorChooseEnumOptions
                curField={curField}
            />
        : null
    )
}

function RecursiveFormPreview(props: PreviewFieldProps) {
    const { curField } = props
    return (
        curField.field_type === 'form' ?
            <FormRecursionEdit curField={curField} />
        : null
    )
}