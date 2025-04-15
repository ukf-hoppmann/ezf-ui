import { Box, Button, FormControl, Grid2, InputLabel, MenuItem, Paper, Select, Stack, TextField } from "@mui/material"
import { sxBuilder, sxChoices } from "../../../Redux/Styling/SlotProps"
import React from "react"


interface IEntryFiled {
    lable: string,
    valueType: string,
    corField: string,
    enumValues?: string[]
}

const fieldList: IEntryFiled[] = [
    { lable: 'First Name', valueType: 'string', corField: 'first_name' },
    { lable: 'Last Name', valueType: 'string', corField: 'last_name' },
    { lable: 'PIZ', valueType: 'integer', corField: 'piz' },
    { lable: 'Sex', valueType: 'enum', corField: 'sex', enumValues: ['m', 'f', 'unknown']}
]


export default function PatientCoreDataView() {



    return(
        <Paper 
            sx={sxBuilder([sxChoices.fullSize()])}
            elevation={10}
        >
            <Stack>
                
                <EntryFields fieldList={fieldList}/>


                <NewPatientButtons />
            </Stack>


        </Paper>
    )
}




interface IEntryFieldsProps {
    fieldList: IEntryFiled[]
}

function EntryFields(props: IEntryFieldsProps) {
    
    
    return (
        <Grid2 container>

            {props.fieldList.map((element) => {
                console.log(element);
                
                return (
                    <Grid2 size= {6} sx={{p:1}}>
                        <EntryField
                            key={element.corField}
                            field={element}
                        />
                    </Grid2>
                )
            })}
        </Grid2>
    )



}


interface IEntryFieldProps {
    field: IEntryFiled
}

function EntryField(props: IEntryFieldProps) {
    const {field} = props

    const presetSx = {
        width: '100%',
        height: '100%',
    }

    switch (field.valueType) {
        case 'string': {
            console.log(field.lable)
            return(
                <TextField
                    sx={presetSx}
                    label={field.lable}
                />
            )
        }

        case 'integer': {
            return (
                <TextField
                sx={presetSx}
                    label={field.lable}
                    type='number'
                />
            )
        }

        case "enum": {
            const [value, setValue] = React.useState<string>("")
            return (
                    <FormControl sx={presetSx}>
                        <InputLabel >{field.lable}</InputLabel>
                        <Select
                            // label={field.field_name}
                            label={field.lable}
                            value={value ?? ""}
                            onChange={(e) => {
                                setValue(e.target.value as string)
                                // handleChange(field, e.target.value)
                            }}
                        >
                            {field.enumValues?.map((element) => (
                                <MenuItem key={element} value={element}>{element}</MenuItem>
                            ))}
                        </Select>
                    </FormControl>
            )
        }



        default: {
            return(
                <h1>HI</h1>
            )
        }


    }
}










function NewPatientButtons() {
    return (
        <Box sx={{ display: 'flex', flexDirection: 'row', pt: 2 }}>
            <Button
                variant="outlined"
            >
                Cancel
            </Button>

            <Box sx={{ flex: '1 1 auto' }} />
            
            <Button
                variant="outlined"
            >
                Save
            </Button>
        </Box>
    )
}
