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
import { AddCircle, DriveFileMove, RemoveCircle, Visibility, VisibilityOff, VisibilityOffTwoTone } from "@mui/icons-material";
import { Card, Chip, Grid, IconButton, List, ListItem, ListItemText, MenuItem, Stack, TextField, Tooltip } from "@mui/material";
import { IConfirmationModalInfo } from "../../../Redux/Entities/ModalEntities";
import { IEnumOption, IForm, IFormField, IProcess } from "../../../Redux/Entities/ProcessManagerEntities";
import { confirmationModalThunkWithBody } from "../../../Redux/LoggingAndUserinteractions/ModalThunk";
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
        const modalBody = (returnValues: IReturnData) => {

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

        const response = await dispatch(confirmationModalThunkWithBody(confirmationObject, modalBody, {selectedForm: ''} as IReturnData))
        
        if (response.buttonSelection) {
            const responseData = response.data as IReturnData
            const targetFormId = responseData.selectedForm
            if (!!!targetFormId || targetFormId === curForm.form_id) return // nothing to do
            moveFieldToForm(targetFormId, curForm.form_id, curField)
        }
    }



    // this function opens a modal to add enum options 
    const addOptionsToEnumField = async () => {


        const confirmationObject: IConfirmationModalInfo = {
        modalHeader: "Add options for selection field.",
        userMessage: "Define the options for this selection field.",
        alertType: undefined
        }

        // Define the modal body 
        const modalBody = (curField: IFormField) => {


            // prepare a list entry based on the enum options
            function ListEntry ({option, newOption}: {option: IEnumOption, newOption: boolean}) {
                

                function AddButton() {
                    return (
                        <>
                            <Card 
                                children={
                                    "Add new option"
                                }
                            />
                        </>
                        // <IconButton children={<AddCircle />} onClick={() => {console.log("NEEDS IMPLEMENTATION");
                        // }}/>
                    )
                }

                function Active() {
                    return (
                        <IconButton children={<Visibility />} onClick={() => {console.log("NEEDS IMPLEMENTATION")}}/>
                    )
                }


                function Inactive() {
                    return (
                        <IconButton children={<VisibilityOff />} onClick={() => {console.log("NEEDS IMPLEMENTATION")}}/>
                    )
                }


                return (
                    <ListItem key={option.id}>
                        <Stack direction="row" spacing={1} alignItems="center">
                            {newOption

                            // I BREAK:
                            // Needs further implementatiosn.
                            // toggle between active and inactive state of options
                            // set up onChange for textfield to edit option label

                            ? <AddButton />
                            : option.active 
                                ?  <Active />
                                : <Inactive />

                            }
                            <TextField
                                fullWidth
                                size="small"
                                label={newOption ? "New option" : "Edit option"}
                                defaultValue={option.option}
                                onChange={(e) => {
                                    const updatedOption = { ...option, option: e.target.value }
                                }}

                            />
                        </Stack>
                    </ListItem>
                )


            }


            const setEnumValues = (enumValueString: string) => {
            let choices = enumValueString
                .split('\n')
                .map(choice => choice.trim())
                .filter(choice => choice !== "")
            curField.enum_values = choices
            }

            return (
                <>
                    <List 
                        dense
                        children={
                            [
                                curField.enum_options?.map((option) => (
                                <ListEntry option={option} newOption={false}/>
                            )),
                            <ListEntry option={{id: 'new', option: "Add new option", position: -1, active: true}} newOption={true} />,
                        ]
                        }
                    >
                    </List>

                    {/* <TextField 
                        fullWidth
                        multiline
                        label={"Add enum choices. One choice per line."}
                        defaultValue={curField.enum_values?.join('\n') ?? ''}
                        onChange={(e) => setEnumValues(e.target.value)}
                    /> */}
                </>
            )
        }

        await dispatch(confirmationModalThunkWithBody(confirmationObject, modalBody, curField ))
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
