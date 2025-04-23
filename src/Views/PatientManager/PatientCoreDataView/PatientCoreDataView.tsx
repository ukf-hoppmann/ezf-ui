import { Box, Button, Grid2, Paper, Stack } from "@mui/material"
import { ReactNode, useState } from "react"
import { IFormField } from "../../../Redux/Entities/ProcessManagerEntities"
import { sxBuilder, sxChoices } from "../../../Redux/Styling/SlotProps"
// import FlexibleTypeField from "../../Basics/General/FlexibleTypeFields"


let initialFieldList: IFormField[] = [
    {field_id: '1', field_name: 'First Name', field_type: 'str', field_value: '', field_mandatory: true},
    {field_id: '2', field_name: 'Last Name', field_type: 'str', field_value: '', },
    {field_id: '3', field_name: 'PIZ', field_type: 'integer', field_value: '', field_regex_restriction: new RegExp('^\\d{8}$'), field_mandatory: true},
    {field_id: '4', field_name: 'Sex', field_type: 'enum', field_value: '', enum_values: ['male', 'female', 'unknown']},
    {field_id: '5', field_name: 'Identifyer', field_type: 'fieldList', field_value: '', add_new_field_button: 'Add Identifyer' ,field_list_values: [
        {field_id: '1', field_name: 'MTBID', field_type: 'float', field_value: '', field_regex_restriction: new RegExp('^\\d{8}$'), field_mandatory: true},
    ] },
    // {field_id: '5', field_name: '', field_type: '', field_value: '', }
]

interface IPatientCoreDataViewProps {
    setView: (view: ReactNode) => void
}

export default function PatientCoreDataView(props: IPatientCoreDataViewProps) {
    const [errorEntryList, setErrorEntryList] = useState<string[]>([])

    return(
        <Paper 
            sx={sxBuilder([sxChoices.fullSize()])}
            elevation={10}
        >
            <Stack>
                
                <EntryFields 
                    errorEntryList={errorEntryList}
                    setErrorEntryList={setErrorEntryList}
                />
                <NewPatientButtons setView={props.setView} />
            </Stack>


        </Paper>
    )
}



interface IEntryFields {
    errorEntryList: string[];
    setErrorEntryList: React.Dispatch<React.SetStateAction<string[]>>;
}

function EntryFields(props: IEntryFields) {

    const [fieldList, setFieldList] = useState(initialFieldList)

    const persistField =  (newField: IFormField) => {
        const updatedFieldList = fieldList.map((origField) =>
            origField.field_id === newField.field_id ? newField : origField
        );
        setFieldList(updatedFieldList);
    }
    
    
    return (
        <Grid2 container>

            {fieldList.map((element) => {
                
                return (
                    <Grid2 size= {6} sx={{p:1}} key={element.field_id}>
                        {/* <FlexibleTypeField
                            field={element}
                            persistField={persistField}
                            errorEntryList={props.errorEntryList}
                            setErrorEntryList={props.setErrorEntryList}
                        /> */}
                    </Grid2>
                )
            })}
        </Grid2>
    )



}





interface INewPatientButtonsProps {
    setView: (view: ReactNode) => void
}

function NewPatientButtons(props: INewPatientButtonsProps) {
    return (
        <Box sx={{ display: 'flex', flexDirection: 'row', pt: 2 }}>
            <Button
                variant="outlined"
                onClick={() => {
                    props.setView(null)
                }}
            >
                Cancel
            </Button>

            <Box sx={{ flex: '1 1 auto' }} />
            
            <Button
                variant="outlined"
                onClick={() => {
                    props.setView(null)
                }}
            >
                Save
            </Button>
        </Box>
    )
}
