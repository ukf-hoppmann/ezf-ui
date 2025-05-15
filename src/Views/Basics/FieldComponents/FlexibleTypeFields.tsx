/**
 * FlexibleTypeField component dynamically renders different types of form fields
 * based on the `field_type` property of the provided `field` object. It supports
 * various field types such as "datetime", "date", "bool", "integer", "float", "enum",
 * "str", and "fieldList". The component also handles validation and updates the field
 * value using the `persistField` callback.
 *
 * @param props - The properties for the FlexibleTypeField component.
 * @param props.field - The field object containing metadata and value for rendering.
 * @param props.persistField - Callback function to persist the updated field value.
 * @param props.errorEntryList - List of error entries for validation purposes.
 * @param props.setErrorEntryList - Function to update the error entry list.
 *
 * @returns A JSX element representing the appropriate form field based on the field type.
 */

import { AddCircleOutline } from "@mui/icons-material"
import { Alert, Button, Dialog, FormControl, FormControlLabel, Grid2, InputLabel, MenuItem, Modal, Paper, Select, Stack, Switch, TextField } from "@mui/material"
import { useEffect, useState } from "react"
import { v4 as uuidv4 } from "uuid"
import { IFormField } from "../../../Redux/Entities/ProcessManagerEntities"
import { slotPropsBuilder, slotPropsChoices, sxBuilder, sxChoices } from "../../../Redux/Styling/SlotProps"
import { WarnMessage } from "../WarnAndErrors/Noninteractive"
import DateField from "./DateField"


interface FlexibleTypeFieldProps {
    field: IFormField
    persistField: (field: IFormField) => void
    errorEntryList: string[]
    setErrorEntryList: React.Dispatch<React.SetStateAction<string[]>>
}

export default function FlexibleTypeField(props: FlexibleTypeFieldProps) {

    const { field, persistField, errorEntryList, setErrorEntryList} = props

    const updateFieldValue = (field: IFormField, newValue: string | boolean | number | Date | IFormField[]) => {
        const newField = { ...field }

        // check if there are input restrictions as regex
        // if so do not take value upon violation
        // without restrictions store all data
        if (field.field_regex_restriction) {
            const isValidInput = newField.field_regex_restriction?.test(newValue.toString())
            if (isValidInput){
                newField.field_value = newValue
            }
        } else {
            newField.field_value = newValue
        }
        persistField(newField)
    }



    switch (field.field_type) {
        case "datetime": {
            const [validField, setValidField] = useState(true)
            useEffect(() => {
                setValidField(!Boolean(validateField(field)))
            }, [field.field_value])
            return (
                <TextField
                    type="datetime-local"
                    label={field.field_name}
                    fullWidth
                    value={field.field_value ?? ""}
                    required={field.field_mandatory}
                    error={!validField}
                    onChange={(e) => {
                        updateFieldValue(field, e.target.value)
                    }}
                    slotProps={slotPropsBuilder([slotPropsChoices.shrinkLable])} 
                    />
            )
        }
        case "date": {
            return (
                <DateField 
                    field={field}
                    updateFieldValue={updateFieldValue}
                />
            )
            // const [validField, setValidField] = useState(true)
            // useEffect(() => {
            //     setValidField(!Boolean(validateField(field)))
            // }, [field.field_value])

            // // prepare the input props depending on the options
            // const inputProps = () => {
            //     const minDate = {input: {inputProps: {min: new Date().toLocaleDateString('en-CA')}}}
            //     return slotPropsBuilder([slotPropsChoices.shrinkLable, minDate])
            // }
            // console.log(inputProps());
            
            
            // return (
            //     <>
            //         <TextField
            //             type="date"
            //             label={field.field_name}
            //             fullWidth
            //             value={field.field_value ?? ""}
            //             required={field.field_mandatory}
            //             error={!validField}
            //             onChange={(e) => {
            //                 updateFieldValue(field, e.target.value)
            //             }}
            //             slotProps={{
            //                 inputLabel: {
            //                     shrink: true
            //                 },
            //                 input: {
            //                     inputProps: {
            //                         min: new Date().toLocaleDateString('en-CA')
            //                     }
            //                 }
                            
            //             }}
            //             />
            //     </>
            // )
        }
        case "bool": {
            return (
                    <FormControlLabel
                        label={field.field_name}
                        control={<Switch
                            checked={field.field_value === true}
                            onChange={(e) => {
                                updateFieldValue(field, e.target.checked)
                            }}
                        />}
                        
                    />
            )

        }
        case "integer": {
            const [validField, setValidField] = useState(true)
            useEffect(() => {
                setValidField(!Boolean(validateField(field)))
            }, [field.field_value])

            return (
                    <TextField
                        type="number"
                        label={field.field_name}
                        value={field.field_value ?? ""}
                        fullWidth
                        error={!validField}
                        required={field.field_mandatory}
                        onChange={(e) => {
                            let parsVal = parseInt(e.target.value)
                            updateFieldValue(field, isNaN(parsVal) ? "" : parsVal)
                        }}
                    />
            )
        }
        case "float": {
            const [validField, setValidField] = useState(true)
            useEffect(() => {
                setValidField(!Boolean(validateField(field)))
            }, [field.field_value])
            return (
                    <TextField
                        type="number"
                        label={field.field_name}
                        slotProps={slotPropsBuilder([slotPropsChoices.shrinkLable()])}
                        value={field.field_value ?? ""}
                        fullWidth
                        required={field.field_mandatory}
                        error={!validField}
                        onChange={(e) => {
                            let parsVal = parseFloat(e.target.value)
                            updateFieldValue(field, isNaN(parsVal) ? "" : parsVal)
                        }}
                    />
            )
        }
        case "enum": {
            const [validField, setValidField] = useState(true)
            useEffect(() => {
                setValidField(!Boolean(validateField(field)))
            }, [field.field_value])
            return (
                <TextField
                    select
                    fullWidth
                    label={field.field_name}
                    slotProps={slotPropsBuilder([slotPropsChoices.shrinkLable()])}
                    value={String(field.field_value ?? "")}
                    required={field.field_mandatory}
                    error={!validField}
                    onChange={(e) => {
                        updateFieldValue(field, e.target.value)
                    }}
                >
                    {field.enum_values?.map((element) => (
                                <MenuItem key={element} value={element}>{element}</MenuItem>
                            ))}
                </TextField>
            )
        }
        case "str": {
            const [validField, setValidField] = useState(true)
            useEffect(() => {
                setValidField(!Boolean(validateField(field)))
            }, [field.field_value])
            return (
                <TextField
                    label={field.field_name}
                    slotProps={slotPropsBuilder([slotPropsChoices.shrinkLable()])}
                    fullWidth
                    value={field.field_value ?? ""}
                    required={field.field_mandatory}
                    error={!validField}
                    onChange={(e) => {
                        updateFieldValue(field, e.target.value)
                    }}
                />
            )
        }


        // The fieldlist generates a list of FlexibleTypeFields 
        case "fieldList": {

            const [isOpen, setOpen] = useState(false)
            const [warnMessage, setWarnMessage] = useState<string | null>(null)
            const handleInnerChange = (innerField: IFormField) => {
                const updatedFieldList = field.field_list_values?.map((listField) => {
                    return listField.field_id === innerField.field_id ? innerField : listField;
                })
                field.field_list_values = updatedFieldList;
                persistField(field);
            }


            // This section handles adding a new field to the list of fields
            const handleAddNewField = (newField: IFormField) => {

                let persist = true
                // check if type and name is set
                if (!newField.field_type ) {
                    setWarnMessage("Choose a field type.")
                    persist = false
                }

                if (!newField.field_name) {
                    setWarnMessage("Field name must be set")
                    persist = false
                }
                const fieldExists = field.field_list_values?.find((curField) => curField.field_name === newField.field_name)
                if (fieldExists){
                    setWarnMessage(newField.field_name + " already exists. Choose a different name")
                    persist = false
                }

                if (persist) {
                    field.field_list_values?.push(newField)
                    persistField(field)
                }
            }

            return (
                <>
                    <WarnMessage
                        isOpen={Boolean(warnMessage)}
                        setOpen={setWarnMessage}
                        text={warnMessage}
                    />

                    <Stack spacing={1}>
                        <TextField variant="standard" label={field.field_name} disabled />
                        {field.field_list_values?.map(listField => (
                            <FlexibleTypeField 
                                    key={listField.field_id}
                                    errorEntryList={errorEntryList} 
                                    field={listField} 
                                    persistField={handleInnerChange}
                                    setErrorEntryList={setErrorEntryList} 
                            />
                        ))}
                    
                        {
                            field.add_new_field_button 
                            ? 
                            <Button 
                                variant="outlined"
                                startIcon={<AddCircleOutline />}
                                onClick={() => setOpen(true)}
                            >
                                {field.add_new_field_button}
                            </Button>
                            : null
                        }

                        <AddNewField 
                                isOpen={isOpen}
                                setOpen={setOpen}
                                handleAddNewField={handleAddNewField}
                                choiceList={field.enum_values ?? []}
                        />
                    
                    </Stack>
                </>
            )
        }

        default:
            return (
                <h3>The field {field.field_type} could not be mapped.</h3>
            )
    }
}



// This function checks if the field is valid or not. It returns a string with the name of the field that is invalid.
export function validateField(field: IFormField): string {
    let errors = new Set<string>()

    // validate the field recursively if it is a fieldList
    if (field.field_type === 'fieldList' && field.field_list_values) {
        field.field_list_values.forEach((listField) => {
            const innerErrorField = validateField(listField)
            if (Boolean(innerErrorField)) {
                errors.add(innerErrorField)
            }
        })

    } else{
        // check for mandatory fields
        if (field.field_mandatory && field.field_value === '') {
            
            errors.add(field.field_name)
        }
        
        // check for regex restrictions
        if (field.field_regex_validation && !field.field_regex_validation.test(field.field_value as string)) {
            errors.add(field.field_name)
        }
    }
    return Array.from(errors).join(', ')
}






interface IAddNewFieldProps {
    isOpen: boolean
    setOpen: (event: boolean) => void
    handleAddNewField: (newField: IFormField) => void
    choiceList: string[]
}

function AddNewField(props: IAddNewFieldProps) {
    const [fieldType, setFieldType] = useState('')
    const [fieldName, setFieldName] = useState('')
    const [openDialog, setOpenDialog] = useState(false)
    
    useEffect(() => {
        setFieldName('')
        setFieldType('')
    }, [props.isOpen])
    
    
    let fieldChoices
    if (props.choiceList && props.choiceList.length > 0) {
        fieldChoices = props.choiceList
    } else {
        fieldChoices = ['str', 'integer', 'float', 'bool', 'date', 'datetime']
    }



    const createNewFieldElement = () => {
        const hasName = (fieldName != null && fieldName != "")
        const hasType = (fieldType != null && fieldName != "")
        
        if (hasName && hasType) {
            const newField: IFormField = {
                field_id: uuidv4(),
                field_name: fieldName,
                field_type: fieldType,
                field_value: "",
            }
            props.handleAddNewField(newField)
            props.setOpen(false)
        } else {
            setOpenDialog(true)
        }


    }

    return (
        <Modal
            aria-label="New flexible field modal"
            open={props.isOpen}
            onClose={(_, reason) => {
                if (reason === "backdropClick") return;
                props.setOpen(false)}
            }
        >
            <Paper elevation={5} sx={sxBuilder([sxChoices.centricPositioning()])}>
                <Stack spacing={1} sx={{p: 1}}>

                    {/* choice field for choosing the field type*/}
                    <FormControl >
                        <InputLabel>Field Type</InputLabel>
                        <Select
                            value={fieldType}
                            onChange={(e) => {
                                setFieldType(e.target.value)
                            }}
                        >
                            {fieldChoices.map((element) => (
                                <MenuItem key={element} value={element}>{element}</MenuItem>
                            ))}
                        </Select>
                    </FormControl>
                    

                    {/* add the name of the new field */}
                    <TextField 
                        label='Field Name'
                        value={fieldName}
                        onChange={(e) => setFieldName(e.target.value)}
                    />

                    {/* Prepare the buttons for generating a new field */}
                    <Grid2 container>
                        <Grid2 size={6}>
                            <Button fullWidth onClick={() => props.setOpen(false)}>
                                Cancel
                            </Button>
                        </Grid2>
                        <Grid2 size={6}>
                            <Button fullWidth onClick={createNewFieldElement}>
                                Ok
                            </Button>
                        </Grid2>
                    </Grid2>

                </Stack>



                {/* Show missing value dialog. */}
                <Dialog open={openDialog} onClose={() => setOpenDialog(false)}>
                    <Alert severity="warning" color="warning">
                        Not all values set. Fill out the missing values
                    </Alert>
                </Dialog>
            </Paper>
        </Modal>
    )
}
