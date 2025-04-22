import { AddCircleOutline } from "@mui/icons-material"
import { Alert, Button, Dialog, FormControl, FormControlLabel, Grid2, InputLabel, MenuItem, Modal, Paper, Select, Stack, Switch, TextField } from "@mui/material"
import { useState } from "react"
import { IFormField } from "../../../Redux/Entities/ProcessManagerEntities"
import { builderChoices, slotPropsBuilder, sxBuilder, sxChoices } from "../../../Redux/Styling/SlotProps"
import { v4 as uuidv4 } from "uuid"


interface FlexibleTypeFieldProps {
    field: IFormField
    persistField: (field: IFormField) => void
    errorEntryList: string[]
    setErrorEntryList: React.Dispatch<React.SetStateAction<string[]>>
}

export default function FlexibleTypeField(props: FlexibleTypeFieldProps) {

    const { field, persistField, errorEntryList, setErrorEntryList} = props
    const presetSx = {
        width: "100%",
    }


    const updateFieldValue = (field: IFormField, newValue: string | boolean | number | Date | IFormField[]) => {
        const newField = { ...field }
        newField.field_value = newValue
        persistField(newField)
    }



    switch (field.field_type) {
        case "datetime": {
            return (
                <TextField
                    type="datetime-local"
                    // label={field.field_name}
                    label={field.field_type}
                    sx={presetSx}
                    value={field.field_value ?? ""}
                    onChange={(e) => {
                        updateFieldValue(field, e.target.value)
                    }}
                    slotProps={slotPropsBuilder([builderChoices.shrinkLable])} 
                    />
            )
        }
        case "date": {
            return (
                    <TextField
                        type="date"
                        // label={field.field_name}
                        label={field.field_type}
                        sx={presetSx}
                        value={field.field_value ?? ""}
                        onChange={(e) => {
                            updateFieldValue(field, e.target.value)
                        }}
                        slotProps={{
                            inputLabel: {
                                shrink: true,
                            },
                        }}>

                    </TextField>
            )
        }
        case "bool": {
            return (
                    <FormControlLabel
                        control={<Switch
                            checked={field.field_value === true}
                            onChange={(e) => {
                                updateFieldValue(field, e.target.checked)
                            }}
                        />}
                        label={field.field_type}
                    />
            )

        }
        case "integer": {
            const [fieldError, setFieldError] = useState(false)
            return (
                    <TextField
                        type="number"
                        label={field.field_type}
                        value={field.field_value ?? ""}
                        sx={presetSx}
                        error={fieldError}
                        required={field.field_mandatory}
                        onChange={(e) => {
                            let parsVal = parseInt(e.target.value)
                            if (!isNaN(parsVal)) {
                                validateField({
                                    field: field,
                                    value: e.target.value,
                                    setFieldError: setFieldError,
                                    errorEntryList: errorEntryList,
                                    setErrorEntryList: setErrorEntryList
                                })
                                updateFieldValue(field, e.target.value)
                            }
                        }}
                    />
            )
        }
        case "float": {
            const [fieldError, setFieldError] = useState(false)
            return (
                    <TextField
                        type="number"
                        // label={field.field_name}
                        label={field.field_type}
                        value={field.field_value ?? ""}
                        sx={presetSx}
                        error={fieldError}
                        onChange={(e) => {
                            let parsVal = parseFloat(e.target.value)
                            if (!isNaN(parsVal)) {
                                // handleChange(field, parsVal)
                                updateFieldValue(field, e.target.value)
                                validateField({
                                    field: field,
                                    value: e.target.value,
                                    setFieldError: setFieldError,
                                    errorEntryList: errorEntryList,
                                    setErrorEntryList: setErrorEntryList
                                })
                            }
                        }}
                    />
            )
        }
        case "enum": {
            return (
                    <FormControl sx={presetSx}>
                        <InputLabel >{field.field_type}</InputLabel>
                        <Select
                            // label={field.field_name}
                            label={field.field_type}
                            value={String(field.field_value ?? "")}
                            onChange={(e) => {
                                updateFieldValue(field, e.target.value)
                                // handleChange(field, e.target.value)
                            }}
                        >
                            {field.enum_values?.map((element) => (
                                <MenuItem key={element} value={element}>{element}</MenuItem>
                            ))}
                        </Select>
                    </FormControl>
            )
        }
        case "str": {
            const [fieldError, setFieldError] = useState(false)
            return (
                <TextField
                    // label={field.field_name}
                    label={field.field_type}
                    sx={presetSx}
                    value={field.field_value ?? ""}
                    error={fieldError}
                    onChange={(e) => {
                        updateFieldValue(field, e.target.value)
                        // handleChange(field, e.target.value)
                        validateField({
                            field: field,
                            value: e.target.value,
                            setFieldError: setFieldError,
                            errorEntryList: errorEntryList,
                            setErrorEntryList: setErrorEntryList
                        })
                    }}
                >

                </TextField>
            )
        }


        case "fieldList": {

            const [isOpen, setOpen] = useState(false)
            const handleInnerChange = (innerField: IFormField) => {
                const updatedFieldList = field.field_list_values?.map((listField) => {
                    return listField.field_id === innerField.field_id ? innerField : listField;
                })
                field.field_list_values = updatedFieldList;
                persistField(field);
            }


            // This section handles adding a new field to the list of fields
            const handleAddNewField = (newField: IFormField) => {
                field.field_list_values?.push(newField)
                persistField(field)
            }


            return (
                <Stack spacing={0.5}>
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
                   />
                   
                </Stack>
            )
        }

        default:
            return (
                <h3>The field {field.field_type} could not be mapped.</h3>
            )
    }
}


interface IValidateFieldProps {
    errorEntryList: string[]
    setErrorEntryList: React.Dispatch<React.SetStateAction<string[]>>
    field: IFormField, value: string, setFieldError: (b: boolean) => void

}
function validateField(props: IValidateFieldProps) {
    let validRegex = true
    // validate by regex
    if ( props.field.field_regex_restriction && !props.value.match(props.field.field_regex_restriction)) {
        validRegex = false
    } else {
        validRegex = true
    }


    // check for all validations
    if (!validRegex) {
        props.setFieldError(true)
        if (!props.errorEntryList.includes(props.field.field_id)) {
            props.setErrorEntryList([...props.errorEntryList, props.field.field_id]);
        }
    } else {
        props.setFieldError(false)
        if (props.errorEntryList.includes(props.field.field_id)) {
            props.setErrorEntryList(props.errorEntryList.filter(id => id !== props.field.field_id));
        }
    }

}




interface IAddNewFieldProps {
    isOpen: boolean
    setOpen: (event: boolean) => void
    handleAddNewField: (newField: IFormField) => void
}
function AddNewField(props: IAddNewFieldProps) {
    const [fieldType, setFieldType] = useState('')
    const fieldChoices = ['str', 'integer', 'float', 'bool', 'date', 'datetime']
    const [fieldName, setFieldName] = useState('')
    const [openDialog, setOpenDialog] = useState(false)


    const createNewFieldElement = () => {
        console.log(fieldName);
        console.log(fieldType);
        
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
            open={props.isOpen}
            onClose={(_, reason) => {
                if (reason === "backdropClick") return;
                props.setOpen(false)}
            }
        >
            <Paper elevation={5} sx={sxBuilder([sxChoices.centricPositioning])}>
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
