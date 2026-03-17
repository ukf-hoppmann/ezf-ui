

// Preview of the single form fields

import { RemoveCircle } from "@mui/icons-material";
import { Chip, Grid, IconButton, TextField, Tooltip } from "@mui/material";
import { IForm, IFormField, IProcess } from "../../../../Redux/Entities/ProcessManagerEntities";
import { UpdateFieldValueProps } from "../../../PatientManager/DetailView/ProcessManager/FieldComponents/FormRecursionField";
import { MoveToFormButton } from "../EditorMoveToFormButton";

// enhance fields with buttons for deleting and editing these fields
interface BasePreviewFieldProps {
    processTemplate: IProcess
    curForm: IForm
    curField: IFormField
    persistField: (newField: IFormField) => void;
    updateFieldValue?: (props: UpdateFieldValueProps) => void;
    removeField: (removeField: IFormField) => void
    moveFieldToForm: (newFormId: string, origFormId: string, curField: IFormField) => void
}



// this component is responsible for rendering the preview of a single form field and providing buttons for editing and deleting the field. It also provides drag-and-drop functionality to reorder fields within the form and move fields between forms.
export function BasePreviewField(props: BasePreviewFieldProps) {
    const { curField, persistField, removeField, processTemplate, curForm, moveFieldToForm } = props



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
                    curForm={curForm}
                    moveFieldToForm={moveFieldToForm}
                    processTemplate={processTemplate}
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