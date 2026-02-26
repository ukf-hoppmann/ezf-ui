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
import { AddCircle, DriveFileMove, RemoveCircle, Visibility, VisibilityOff } from "@mui/icons-material";
import { Chip, Grid, IconButton, List, ListItem, MenuItem, Paper, Stack, TextField, Tooltip } from "@mui/material";
import { useEffect, useState } from "react";
import { IConfirmationModalInfo } from "../../../Redux/Entities/ModalEntities";
import { createNewEnumOption, IEnumOption, IForm, IFormField, IProcess } from "../../../Redux/Entities/ProcessManagerEntities";
import { confirmationModalThunkWithBody, confirmationModalThunkWithBodyRenderer } from "../../../Redux/LoggingAndUserinteractions/ModalThunk";
import { setFormField } from "../../../Redux/PatientManager/PatientManagerSlice";
import { useAppDispatch } from "../../../Redux/ReduxStore";
import { slotPropsBuilder, slotPropsChoices } from "../../../Redux/Styling/SlotProps";
import { UpdateFieldValueProps } from "../../PatientManager/DetailView/ProcessManager/FieldComponents/FlexibleTypeFields";
import { GetFieldIcon } from "../ProcessBuilderHelper/IconChooser";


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
                        <PreviewFields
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







// Preview of the single form fields
// enhance fields with buttons for deleting and editing these fields
interface PreviewFieldProps {
    processTemplate: IProcess
    curForm: IForm
    curField: IFormField
    persistField: (newField: IFormField) => void;
    updateFieldValue?: (props: UpdateFieldValueProps) => void;
    removeField: (removeField: IFormField) => void
    moveFieldToForm: (newFormId: string, origFormId: string, curField: IFormField) => void
}



// this component is responsible for rendering the preview of a single form field and providing buttons for editing and deleting the field. It also provides drag-and-drop functionality to reorder fields within the form and move fields between forms.
function PreviewFields(props: PreviewFieldProps) {
    const { curField, persistField, removeField, processTemplate, curForm, moveFieldToForm } = props
    const dispatch = useAppDispatch()


    const {attributes, listeners, setNodeRef, transform, transition: sortableTransition} = useSortable({
        id: curField.field_id,
        data: curField
    })



    const onMoveToOtherFormButtonClick = async (): Promise<void> => {

        const confirmationObject = {
            modalHeader: "Move field to another form.",
            alertType: undefined
        } as IConfirmationModalInfo


        interface IReturnData {
            selectedForm: string
        }


        const moveFieldModalBody = (returnValues: IReturnData) => {

            return (
                <TextField 
                    select
                    fullWidth
                    label={"Choose the target form."}
                    slotProps={slotPropsBuilder([slotPropsChoices.shrinkLable])}
                    defaultValue={''}
                    onChange={(e) => returnValues.selectedForm = e.target.value as string}
                    children={
                        processTemplate.forms.map(form => {
                            return(
                                <MenuItem
                                    value={form.form_id}
                                    key={form.form_id}
                                    children={form.form_label}
                                />
                            )
                        })
                    }   
                />
            )
        }

        const response = await dispatch(confirmationModalThunkWithBodyRenderer(confirmationObject, moveFieldModalBody, {selectedForm: ''} as IReturnData))
        
        if (response.buttonSelection) {
            const responseData = response.data as IReturnData
            const targetFormId = responseData.selectedForm
            if (!!!targetFormId || targetFormId === curForm.form_id) return // nothing to do
            moveFieldToForm(targetFormId, curForm.form_id, curField)
        }
    }








    // this function opens a modal to add enum options 
    // the modal contains a list of already available options and a button to add new options. New options are added to the list immediately and can be edited there. 
    // Changes are persisted when the modal is closed with the confirm button

    const addOptionsToEnumField = async () => {

        const confirmationObject: IConfirmationModalInfo = {
        modalHeader: "Add options for selection field.",
        userMessage: "Define the options for this selection field.",
        alertType: undefined
        }

        // Define the modal body 
        interface IEditEnumOptionsModalBody {
            curField: IFormField
        }

        function EditEnumOptionsModalBody({curField}: IEditEnumOptionsModalBody) {

            const [optionList, setOptionList] = useState<IEnumOption[]>(curField.enum_options ?? [])
            

            // update the field's enum options with the current option list whenever it changes
            useEffect( () => {
                curField.enum_options = optionList
            }, [optionList])

            const addOption = (option: IEnumOption) => {
                setOptionList([...optionList, option])

            }

            const removeOption = (optionId: string) => {
                setOptionList(optionList.filter(option => option.id !== optionId))
            }

            
            // prepare a list entry based on the enum options
            function ListEntry ({option, newOption, addOption, removeOption}: {option: IEnumOption, newOption: boolean, addOption: (option: IEnumOption) => void, removeOption: (optionId: string) => void}) {
                
                const [enumOption, setEnumOption] = useState<IEnumOption>(option)

                function AddButton() {
                    return (
                        <>
                            <Chip
                                icon={<AddCircle />}
                                label="Add new option"
                                onClick={() => {
                                    addOption(createNewEnumOption())
                                    console.log("Add New Option");
                                    
                                }}
                            />
                        </>
                    )
                }

                const setActive = () => {
                    setEnumOption({
                        ... enumOption,
                        active: !enumOption.active
                    })
                    option.active = !option.active
                }


                function Active() {
                    return (
                        <>
                            <IconButton children={<Visibility />} onClick={setActive}/>
                            <TextField 
                                label="Active option"
                                value={enumOption.option}
                            />
                        </>
                    )
                }


                function Inactive() {
                    return (
                        <>
                            <IconButton children={<VisibilityOff />} onClick={setActive}/>
                            <TextField 
                                disabled
                                label="Inactive option"
                                value={enumOption.option}
                                
                            />
                        </>
                    )
                }

                return (
                    <ListItem>
                        <Paper 
                            variant="elevation" 
                            sx={{width: '100%', padding: 1}}
                        >
                            <Stack direction="row" spacing={1} alignItems="center" justifyContent="space-between">
                                {
                                    newOption
                                    ? <AddButton />
                                    : enumOption.active 
                                        ?  <Active />
                                        : <Inactive />
                                }
                            </Stack>
                        </Paper>
                    </ListItem>
                )
            }


            // render the list of options and the add button. Changes to the options are handled in the ListEntry component and persisted when the modal is closed with the confirm button.
            return (
                <>
                    <List 
                        dense
                        children={
                            [
                            optionList.map((option) => (
                                <ListEntry 
                                    option={option} 
                                    newOption={false} 
                                    addOption={addOption}
                                    removeOption={removeOption}
                                    key={option.id}
                                />
                            )),
                            <ListEntry 
                                option={{id: 'new', option: "Add new option", position: -1, active: true}} 
                                newOption={true} 
                                addOption={addOption}
                                removeOption={removeOption}
                                key={"New_field"}
                            />,
                            ]
                        }
                    >
                    </List>
                </>
            )
        }

        const curFieldCopy = structuredClone(curField) as IFormField // create a copy of the current field to prevent changes in the modal from directly affecting the preview before confirming changes in the modal
        const response = await dispatch(confirmationModalThunkWithBody(
            confirmationObject, {
                body: <EditEnumOptionsModalBody curField={curFieldCopy}/>,
                bodyData: {curFieldCopy} 
            }
        ))

        if (response.buttonSelection && response.data) {
                persistField(response.data.curFieldCopy)
        }

    }



    return (
        <div ref={setNodeRef} style={{transform: CSS.Translate.toString(transform), transition: sortableTransition}} {...attributes}>
            <Grid container spacing={0.1} alignItems={'center'}>

                <Grid >
                    <Tooltip title="Klick and drag to reorder this field" arrow>
                        <div {...listeners}>
                            <GetFieldIcon fieldType={curField.field_type} />
                        </div>
                    </Tooltip>
                </Grid>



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
                    <Tooltip title="Move field to another form" arrow>
                        <IconButton
                            children={
                                <DriveFileMove fontSize="large" />}
                            onClick={onMoveToOtherFormButtonClick}
                        />
                    </Tooltip>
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
                
                {curField.field_type === 'enum' ? 
                <Grid>
                    <Tooltip title="Add options for selection fields" arrow>
                        <IconButton
                            children={<GetFieldIcon fieldType="enum" size="large"/>}
                            onClick={() => addOptionsToEnumField()}
                        />
                    </Tooltip>
                </Grid>
                : null}

                
            </Grid>
        </div>
    )
}
