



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
import { FieldOptionTypes, FieldTypes, IFieldOption, IFormField } from "../../../../Redux/Entities/ProcessManagerEntities";
import { UpdateFieldValueProps } from "../../../PatientManager/DetailView/ProcessManager/FieldComponents/FlexibleTypeFields";
import { useProcessBuilderContext } from "../../ProcessBuilderContext/ProcessBuilderContext";
import { MoveToFormButton } from "./EditorMoveToFormButton";
import { BoolPresetOption } from "./EditorBoolOptions";

// enhance fields with buttons for deleting and editing these fields
interface BasePreviewFieldProps {
    curField: IFormField
    updateFieldValue?: (props: UpdateFieldValueProps) => void;
}



// this component is responsible for rendering the preview of a single form field and providing buttons for editing and deleting the field. It also provides drag-and-drop functionality to reorder fields within the form and move fields between forms.
export function BasePreviewField(props: BasePreviewFieldProps) {
    const { curField } = props


    const nonFormToggles = (
        <>
            <MandatoryToggle curField={curField} />

            <UniqueFieldToggle curField={curField} />

            <ChildFormValueLabelField curField={curField} />
        </>
    )


    return (
        <>
            <MoveToFormButton curField={curField} />

            <RemoveField curField={curField} />
            
            <EditFieldName curField={curField} />

            {
                (curField.field_type !== FieldTypes.Form) 
                    ? nonFormToggles
                    : null
            }
            {
                
                
                (curField.field_type === FieldTypes.Bool)
                    ? <BoolPresetOption curField={curField}/>
                    : null
            }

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
    const {setFieldOptionActiveStatus} = useProcessBuilderContext()

    const isUnique: boolean = curField.field_options?.some(
        (option: IFieldOption) => option.option === FieldOptionTypes.UniqueFieldValue && option.active === true
    ) ?? false;

    return (
		<Grid>
			<EditorToolTip
				header={t("builder.editorButtons.uniqueValueField.label")}
				body={t("builder.editorButtons.uniqueValueField.tooltip")}
			>
				<IconButton
					onClick={() => {
                        setFieldOptionActiveStatus({
                            fieldId: curField.field_id,
                            optionUpdates: [
                                {
                                    option: FieldOptionTypes.UniqueFieldValue,
                                    activeStatus: !isUnique,
                                },
                            ],
                        })
					}}
				>
					{isUnique 
                        ? <Key color="primary" fontSize="medium" />
                        : <KeyOffOutlined color="disabled" fontSize="medium" />
                        }
				</IconButton>
			</EditorToolTip>
		</Grid>
	);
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
    const {findParentToField, setFieldOptionValue} = useProcessBuilderContext()


    const parentFormField = findParentToField(curField.field_id)
    if (!parentFormField) return

    const isSelected = parentFormField?.field_options?.some(
        (curFieldOption: IFieldOption) =>
            curFieldOption.option === FieldOptionTypes.ChildFormValueLabel &&
            curFieldOption.value?.active?.includes(curField.field_id)
    ) ?? false;



    return (
		<Grid>
			<EditorToolTip
				header={t("builder.editorButtons.childFormValueLabelField.label")}
				body={t("builder.editorButtons.childFormValueLabelField.tooltip")}
			>
				<IconButton
					onClick={() =>
                        setFieldOptionValue({
                            fieldId: parentFormField.field_id,
                            option: FieldOptionTypes.ChildFormValueLabel,
                            value: curField.field_id,
                            isActive: !isSelected,
                            hasSingleOptionValue: false
                        })
					}
				>
					{isSelected ? (
						<FontDownload color="primary" fontSize="medium" />
					) : (
						<FontDownloadOff color="disabled" fontSize="medium" />
					)}
				</IconButton>
			</EditorToolTip>
		</Grid>
	);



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
    const {setFieldOptionActiveStatus} = useProcessBuilderContext()
    
    const isMandatory = curField.field_options?.some((option: IFieldOption) => option.option === FieldOptionTypes.RequiredField && option.active === true) ?? false

    return(
        <Grid >
            <EditorToolTip
                header={t('builder.editorButtons.mandatoryButton.label')}
                body={t("builder.editorButtons.mandatoryButton.tooltip")}
            >
                <IconButton
                    onClick = {() => {
                        setFieldOptionActiveStatus({
                            fieldId: curField.field_id,
                            optionUpdates: [
                                {
                                    option: FieldOptionTypes.RequiredField,
                                    activeStatus: !isMandatory,
                                },
                            ],
                        })
                    }}
                >
                    {isMandatory 
                        ? <Emergency color="primary" fontSize="medium" />
                        : <EmergencyOutlined color="disabled" fontSize="medium" />
                    }
                </IconButton>
            </EditorToolTip>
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
                    children={<RemoveCircle fontSize="medium" />}
                    onClick={() => removeField(curField)}
                />
            </Tooltip>
        </Grid>
    )
}



/**
 * Prepare the general tooltip as to be used in the editor
 */
interface IEditorToolTip {
    header: string,
    body: string,
    children: React.ReactElement
}
export function EditorToolTip(props: IEditorToolTip) {
    const {header, body, children} = props
    const toolTipText = (
        <>
            <h3>{header}</h3>
            <p style={{ whiteSpace: "pre-line" }}>{body}</p>
        </>
    )

    return (
        <Tooltip
            title = {toolTipText}
            arrow
            enterDelay={1000}
            enterNextDelay={1000}
        >
            {children}
        </Tooltip>
    )
}