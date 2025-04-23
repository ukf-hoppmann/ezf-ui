import { Box, Button, Grid2, Paper, Stack } from "@mui/material"
import { ReactNode, useState } from "react"
import { patientFormToPatientCore } from "../../../General/DataMapper/PatientCoreToForm"
import { IFormField } from "../../../Redux/Entities/ProcessManagerEntities"
import { sxBuilder, sxChoices } from "../../../Redux/Styling/SlotProps"
import FlexibleTypeField, { validateField } from "../../Basics/General/FlexibleTypeFields"
import { WarnMessage } from "../../Basics/WarnAndErrors/Noninteractive"


let initialFieldList: IFormField[] = [
    {field_id: '1', field_name: 'First Name', field_type: 'str', field_value: '', field_mandatory: true},
    {field_id: '2', field_name: 'Last Name', field_type: 'str', field_value: '', },
    {field_id: '4', field_name: 'Sex', field_type: 'enum', field_value: '', enum_values: ['male', 'female', 'unknown']},
    {field_id: '5', field_name: 'Identifier', field_type: 'fieldList', field_value: '', add_new_field_button: 'Add Identifyer' ,field_list_values: [
        {field_id: '1', field_name: 'PIZ', field_type: 'float', field_value: '', field_regex_restriction: new RegExp('^\\d{8}$'), field_mandatory: true},
    ] },
    // {field_id: '5', field_name: '', field_type: '', field_value: '', }
]

interface IPatientCoreDataViewProps {
    setView: (view: ReactNode) => void
}

export default function PatientCoreDataView(props: IPatientCoreDataViewProps) {
    const [errorEntryList, setErrorEntryList] = useState<string[]>([])
    const [fieldList, setFieldList] = useState(initialFieldList)

    return(
        <Paper 
            sx={sxBuilder([sxChoices.fullSize()])}
            elevation={10}
        >
            <Stack>
                
                <EntryFields 
                    errorEntryList={errorEntryList}
                    setErrorEntryList={setErrorEntryList}
                    fieldList={fieldList}
                    setFieldList={setFieldList}
                />
                <NewPatientButtons setView={props.setView} fieldList={fieldList}/>
            </Stack>


        </Paper>
    )
}



interface IEntryFields {
    errorEntryList: string[];
    setErrorEntryList: React.Dispatch<React.SetStateAction<string[]>>;
    fieldList: IFormField[];
    setFieldList: React.Dispatch<React.SetStateAction<IFormField[]>>;
}

function EntryFields(props: IEntryFields) {

    

    const persistField =  (newField: IFormField) => {
        const updatedFieldList = props.fieldList.map((origField) =>
            origField.field_id === newField.field_id ? newField : origField
        );
        props.setFieldList(updatedFieldList);
    }
    
    
    return (
        <Grid2 container>

            {props.fieldList.map((element) => {
                
                return (
                    <Grid2 size= {12} sx={{p:1}} key={element.field_id}>
                        <FlexibleTypeField
                            field={element}
                            persistField={persistField}
                            errorEntryList={props.errorEntryList}
                            setErrorEntryList={props.setErrorEntryList}
                        />
                    </Grid2>
                )
            })}
        </Grid2>
    )



}





interface INewPatientButtonsProps {
    setView: (view: ReactNode) => void
    fieldList: IFormField[]
}

function NewPatientButtons(props: INewPatientButtonsProps) {
    // const [openDialog, setOpenDialog] = useState(null)
    const [dialogText, setDialogText] = useState<string | null>(null)

    const transformData = () => {
        
        let errors = new Set<string>()
        props.fieldList.forEach((field) => {
            const hasError = validateField(field)
            if (hasError) {
                errors.add(hasError)
            }
        })

        console.log('errornousFields', [...errors].join(", "));

        const errorFields = [...errors].join(", ")
        if (Boolean(errorFields)) {
            let errorText = "Some fields are not valid. Please correct them before saving: \n"
            errorText += errorFields
            setDialogText(errorText)
        } else {
            const newPatientCore = patientFormToPatientCore(props.fieldList)
            // const newPatientCore = props.fieldList.map((field) => patientFormToPatientCore(props.fieldList))
            console.log('newPatientCore', newPatientCore);    
        }
        
    }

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
                    transformData()
                    // props.setView(null)
                }}
            >
                Save
            </Button>
            <WarnMessage
                text={dialogText ?? ''}
                openDialog={Boolean(dialogText)}
                setOpenDialog={setDialogText}
            />
        </Box>
    )
}
