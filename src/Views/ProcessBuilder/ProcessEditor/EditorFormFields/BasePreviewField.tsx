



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


import { Emergency, EmergencyOutlined, FontDownload, FontDownloadOff, Key, KeyOffOutlined, RemoveCircle } from "@mui/icons-material";
import { Grid, IconButton, TextField, Tooltip } from "@mui/material";
import { useTranslation } from "react-i18next";
import { IFieldOption, IFormField } from "../../../../Redux/Entities/ProcessManagerEntities";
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

            <MandatoryToggle curField={curField} />

            <UniqueFieldToggle curField={curField} />

            <ChildFormValueLabelField curField={curField} />

        </>
    )
}


/**
 * UniqueFieldToggle
 * 
 * This sub-component renders a toggle button to mark a form field as unique, which indicates that the value of this field should be unique across all form entries. It uses a key icon to represent the unique status and provides a tooltip for additional information.
 * 
 * @param props - The properties for the UniqueFieldToggle component.
 * @param props.curField - The current form field being edited, which contains the unique status in its options.
 * 
 * @returns A React component that renders a toggle button for marking a field as unique.
 */

function UniqueFieldToggle({curField}: {curField: IFormField}) {

    
    const {t} = useTranslation()
    const {setFieldOption} = useProcessBuilderContext()

    const tooltipText = prepareTooltipText(
        t("builder.editorButtons.uniqueValueField.label"), 
        t("builder.editorButtons.uniqueValueField.tooltip")
    )

    const isUnique: boolean = curField.field_options?.some(
        (option: IFieldOption) => option.option === 'uniqueFieldValue' && option.value === "true"
    ) ?? false;

    return(
        <Grid>
            <Tooltip
                title={tooltipText}
                arrow
                enterDelay={1000}
                enterNextDelay={1000}
            >
                <IconButton
                    onClick={() => {
                        isUnique
                            ? setFieldOption({fieldId: curField.field_id, option: 'uniqueFieldValue', value: false.toString()})
                            : setFieldOption({fieldId: curField.field_id, option: 'uniqueFieldValue', value: "true"})
                    }}
                >
                    {isUnique
                        ? <Key color="primary" />
                        : <KeyOffOutlined color="disabled" />
                    }
                </IconButton>

            </Tooltip>
        </Grid>
    )
}



/**
 * ChildFormValueLabelField
 * 
 * This sub-component renders a button to select a form field as the label for the values of a recursive child form. When selected, the value of this field will be used as the label for entries in the child form instead of the default label (which is usually the form name and date). It provides visual feedback on whether the field is currently selected as the label and includes a tooltip for additional information.
 * 
 * @param props - The properties for the ChildFormValueLabelField component.
 * @param props.curField - The current form field being edited, which can be selected as the label for a recursive child form.
 * 
 * @returns A React component that renders a button for selecting a field as the label for recursive child form values.
 */
function ChildFormValueLabelField({curField}: {curField: IFormField}) {
    const {t} = useTranslation()
    const {findParentToField, setFieldOption} = useProcessBuilderContext()


    const parentFormField = findParentToField(curField.field_id)
    if (!parentFormField) return

    const isSelected = parentFormField?.field_options?.some(
            (curFieldOption: IFieldOption) =>
                curFieldOption.option === 'childFormValueLabel' &&
                curFieldOption.value === curField.field_id
        ) ?? false;


    const toolTipText = prepareTooltipText(
        t("builder.editorButtons.childFormLabelField.label"), 
        t("builder.editorButtons.childFormLabelField.tooltip")
    )

    return(
        <Grid>
                <Tooltip 
                    title={toolTipText} 
                    arrow
                    enterDelay={1000}
                    enterNextDelay={1000}
                >
                    <IconButton
                        onClick={() => 
                            isSelected 
                                ? setFieldOption({fieldId: parentFormField.field_id, option: 'childFormValueLabel', value: null})
                                : setFieldOption({fieldId: parentFormField.field_id, option: 'childFormValueLabel', value: curField.field_id})}
                    > 
                        {isSelected 
                            ? <FontDownload color="primary" />
                            : <FontDownloadOff color="disabled" />
                        }
                    </IconButton>
                </Tooltip>
            </Grid>
    )



}







/**
 * MandatoryToggle
 * 
 * This sub-component renders a toggle button for marking a field as mandatory. It provides visual feedback on whether the field is currently mandatory and includes a tooltip for additional information.
 * 
 * @param props - The properties for the MandatoryToggle component.
 * @param props.curField - The current form field being edited, which can be marked as mandatory.
 * 
 * @returns A React component that renders a toggle button for marking a field as mandatory.
 */
function MandatoryToggle({curField}: {curField: IFormField}) {
    const {t} = useTranslation()
    const {setFieldOption} = useProcessBuilderContext()
    const tooltipText = prepareTooltipText(t('builder.editorButtons.mandatoryButton.label'), t("builder.editorButtons.mandatoryButton.tooltip"))
    const isMandatory = curField.field_options?.some((option: IFieldOption) => option.option === 'requiredField' && option.value === "true") ?? false

    return(
        <Grid >
            <Tooltip 
                title={tooltipText} 
                arrow
                enterDelay={1000}
                enterNextDelay={1000}
            >
                <IconButton
                    onClick = {() => {

                        setFieldOption({fieldId: curField.field_id, option: 'requiredField', value: (!isMandatory).toString()})

                        // const updatedField = { ...curField, field_mandatory: !curField.field_mandatory }

                        // persistField(updatedField)
                    }}
                >
                    {isMandatory 
                        ? <Emergency color="primary" />
                        : <EmergencyOutlined color="disabled" />
                    }
                    {/* {curField.field_mandatory 
                        ? <Emergency color="primary" />
                        : <EmergencyOutlined color="disabled" />
                    } */}
                </IconButton>
            </Tooltip>
        </Grid>
    )
}




/**
 * EditFieldName
 * 
 * This sub-component renders a text field for editing the name of a form field. It integrates with the process builder context to persist changes to the field name. A tooltip provides additional information about the purpose of this control.
 * @param props - The properties for the EditFieldName component.
 * @param props.curField - The current form field being edited, which can have its name changed.
 * @returns A React component that renders a text field for editing the name of a form field.
 */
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



/**
 * RemoveField
 * 
 * This sub-component renders a button for removing a form field. It integrates with the process builder context to persist the removal of the field. A tooltip provides additional information about the purpose of this control.
 * @param props - The properties for the RemoveField component.
 * @param props.curField - The current form field being edited, which can be removed.
 * @returns A React component that renders a button for removing a form field.
 */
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


function prepareTooltipText(header: string, body: string) {
    return (
        <>
            <h3>{header}</h3>
            <p>{body}</p>
        </>
    )
}