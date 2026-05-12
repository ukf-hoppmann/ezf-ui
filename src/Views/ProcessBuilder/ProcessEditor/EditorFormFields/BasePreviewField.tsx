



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


import { Emergency, EmergencyOutlined, FontDownload, FontDownloadOff, MoreVertOutlined, RemoveCircle, Subtitles } from "@mui/icons-material";
import { Button, Chip, Grid, IconButton, Stack, TextField, Tooltip } from "@mui/material";
import { useTranslation } from "react-i18next";
import { IFieldOption, IFormField } from "../../../../Redux/Entities/ProcessManagerEntities";
import { useNamedOutlet } from "../../../Basics/BasicElements/CustomOultetProvider/MultiOutletProvider";
import { UpdateFieldValueProps } from "../../../PatientManager/DetailView/ProcessManager/FieldComponents/FlexibleTypeFields";
import { useProcessBuilderContext } from "../../ProcessBuilderContext";
import { MoveToFormButton } from "./EditorMoveToFormButton";

// enhance fields with buttons for deleting and editing these fields
interface BasePreviewFieldProps {
    curField: IFormField
    updateFieldValue?: (props: UpdateFieldValueProps) => void;
}



// this component is responsible for rendering the preview of a single form field and providing buttons for editing and deleting the field. It also provides drag-and-drop functionality to reorder fields within the form and move fields between forms.
export function BasePreviewField(props: BasePreviewFieldProps) {
    const { curField } = props

    return (
        <>
            <MoveToFormButton curField={curField} />

            <RemoveField curField={curField} />
            
            <EditFieldName curField={curField} />
            
            <AdditionalOptions curField={curField} />

            <MandatoryToggle curField={curField} />

            <ChildFormValueLabelField curField={curField} />

            
            
        </>
    )
}


// a view containing additional options to not overwhlem the editor

function AdditionalOptions({curField}: {curField: IFormField}) {

    const {t} = useTranslation()
    const {setContent} = useNamedOutlet('sideView')
    // const dispatch = useAppDispatch()

    const optionCollection = () => {
        return (
            <>
                <Stack sx={{margin: '1px'}}>
                    <MandatoryToggle curField={curField} />

                    <ChildFormValueLabelField curField={curField} />



                    <Button 
                        children="LEt Musik play"
                        variant="outlined"
                    />

                    {/* <AdditionalOptions curField={curField} /> */}
                    
                </Stack>
            
            </>
        )
    }

    const showOptions = async () => {
        setContent(optionCollection())
    }



    return (
        <Grid>
            <Tooltip 
                title={t("builder.editorButtons.childFormLabelField.tooltip")} 
                arrow
                enterDelay={1000}
                enterNextDelay={1000}
            >
                <IconButton 
                    children={
                        <MoreVertOutlined />
                    }
                    onClick={showOptions}
                />
                {/* <Chip
                    color='primary'
                    onClick={() => console.log("HI")}
                    variant={'outlined'}
                    label={'other options'}
                >
                </Chip> */}
            </Tooltip>
        </Grid>
    )


}



// a selection for optionally set a user chosen field to be shown for recursive form field field value naming
function ChildFormValueLabelField({curField}: {curField: IFormField}) {
    const {t} = useTranslation()
    const {findParentToField, setFieldOption} = useProcessBuilderContext()


    const parentFormField = findParentToField(curField.field_id)

    // const isSelected = () => {
    //     return parentFormField?.field_options?.some(
    //         (curFieldOption: IFieldOption) =>
    //             curFieldOption.option === 'childFormValueLable' &&
    //             curFieldOption.value === curField.field_id
    //     ) ?? false;
    // }

    const isSelected = parentFormField?.field_options?.some(
            (curFieldOption: IFieldOption) =>
                curFieldOption.option === 'childFormValueLable' &&
                curFieldOption.value === curField.field_id
        ) ?? false;



    const ValueLabelField = () => {
        if (!parentFormField) return
        return (
            <Grid>
                <Tooltip 
                    title={t("builder.editorButtons.childFormLabelField.tooltip")} 
                    arrow
                    enterDelay={1000}
                    enterNextDelay={1000}
                >
                    <IconButton
                        onClick={() => 
                            isSelected 
                                ? setFieldOption(parentFormField.field_id, 'childFormValueLable', null)
                                : setFieldOption(parentFormField.field_id, 'childFormValueLable', curField.field_id)}
                    > 
                        {isSelected 
                            ? <FontDownload color="primary" />
                            : <FontDownloadOff color="disabled" />
                        }
                    </IconButton>
                    {/* <Chip
                        color='primary'
                        onClick={() => 
                            isSelected() 
                                ? setFieldOption(parentFormField.field_id, 'childFormValueLable', null)
                                : setFieldOption(parentFormField.field_id, 'childFormValueLable', curField.field_id)}
                        variant={isSelected() ? 'filled' : 'outlined'}
                        label={t("builder.editorButtons.childFormLabelField.label")}
                    > */}
                    {/* </Chip> */}
                </Tooltip>
            </Grid>
        )
    }



    return(
        <>
            {parentFormField ? <ValueLabelField /> : null}
        </>
    )



}





// Mandatory toggle button
function MandatoryToggle({curField}: {curField: IFormField}) {
    const {t} = useTranslation()
    const {persistField} = useProcessBuilderContext()
    return(
        <Grid >
            <Tooltip 
                title={<><h3>{t('builder.editorButtons.mandatoryButton.label')}</h3><p>{t("builder.editorButtons.mandatoryButton.tooltip")}</p></>} 
                arrow
                enterDelay={1000}
                enterNextDelay={1000}
            >
                <IconButton
                    onClick = {() => {
                        const updatedField = { ...curField, field_mandatory: !curField.field_mandatory }
                        persistField(updatedField)
                    }}
                >
                    {curField.field_mandatory 
                        ? <Emergency color="primary" />
                        : <EmergencyOutlined color="disabled" />
                    }
                </IconButton>
            </Tooltip>
        </Grid>
    )
}





// Edit field name text field
function EditFieldName(props: {curField: IFormField, }) {
    const {curField} = props
    const {t} = useTranslation()
    const {persistField} = useProcessBuilderContext()

    return(
        <Grid >
            <Tooltip 
                title={t("builder.editorButtons.editFieldName.tooltip")} 
                arrow
                enterDelay={1000}
                enterNextDelay={1000}
            >
                <TextField
                    label={t("builder.editorButtons.editFieldName.label")}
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
    )
}



// Remove fileld from form button
function RemoveField({curField}: {curField: IFormField}) {
    const {t} = useTranslation()
    const {removeField} = useProcessBuilderContext()

    {/* Remove button */}
    return (
        <Grid >
            <Tooltip 
                title={t("builder.editorButtons.removeField.tooltip")} 
                arrow
                enterDelay={1000}
                enterNextDelay={1000}
            >
                <IconButton
                    children={<RemoveCircle fontSize="large" />}
                    onClick={() => removeField(curField)}
                />
            </Tooltip>
        </Grid>
    )
}