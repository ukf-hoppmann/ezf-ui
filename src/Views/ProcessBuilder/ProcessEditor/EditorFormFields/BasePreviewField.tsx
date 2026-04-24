



/**
 * Renders a preview of a single form field with controls for editing, deleting, and moving the field.
 * 
 * This component provides:
 * - A button to remove the field from the form.
 * - A chip to toggle whether the field is mandatory.
 * - A button to move the field between forms.
 * - A text field to edit the field's name.
 * 
 * It also integrates with the form template context to persist changes and remove fields.
 *
 * @param props - The properties for the component.
 * @param props.curField - The current form field to preview and edit.
 * @param props.updateFieldValue - Optional callback to update the field value.
 *
 * @returns A set of UI controls for previewing and editing a form field.
 */


import { RemoveCircle } from "@mui/icons-material";
import { Chip, Grid, IconButton, TextField, Tooltip } from "@mui/material";
import { IFormField } from "../../../../Redux/Entities/ProcessManagerEntities";
import { MoveToFormButton } from "../EditorMoveToFormButton";
import { useProcessBuilderContext } from "../../ProcessBuilderContext";
import { UpdateFieldValueProps } from "../../../PatientManager/DetailView/ProcessManager/FieldComponents/FlexibleTypeFields";

// enhance fields with buttons for deleting and editing these fields
interface BasePreviewFieldProps {
    curField: IFormField
    updateFieldValue?: (props: UpdateFieldValueProps) => void;
}



// this component is responsible for rendering the preview of a single form field and providing buttons for editing and deleting the field. It also provides drag-and-drop functionality to reorder fields within the form and move fields between forms.
export function BasePreviewField(props: BasePreviewFieldProps) {
    const { curField } = props
    const {removeField, persistField} = useProcessBuilderContext()

    return (
        <>
            <Grid >
                <Tooltip title="Remove field from form" arrow>
                    <IconButton
                        children={<RemoveCircle fontSize="large" />}
                        onClick={() => removeField(curField)}
                    />
                </Tooltip>
            </Grid>

            <Grid >
                <Tooltip title="Choose if field is mandatory" arrow>
                    <Chip
                        color="primary"
                        variant={curField.field_mandatory ? "filled" : "outlined"}
                        label="Mandatory"
                        onClick={() => {
                            const updatedField = { ...curField, field_mandatory: !curField.field_mandatory }
                            persistField(updatedField)
                        }}
                    />
                </Tooltip>
            </Grid>
                    

            <Grid >
                <MoveToFormButton 
                    curField={curField}
                />
            </Grid>


            <Grid >
                <Tooltip title="Edit field name" arrow>
                    <TextField
                        label="Edit name"
                        value={curField.field_label}
                        onChange={(e) => {
                            const updatedField = { ...curField, field_label: e.target.value }
                            persistField(updatedField)
                        }}
                        variant="standard"
                        fullWidth
                    />
                </Tooltip>
            </Grid>

        </>
    )
}