import { Box, Button, Grid2, Stack } from "@mui/material"
import { ReactNode, useEffect, useState } from "react"
import { patientCoreToPatientForm, patientFormToPatientCore } from "../../../General/DataMapper/PatientCoreToForm"
import { IFormField } from "../../../Redux/Entities/ProcessManagerEntities"
import { usePostPatientDataMutation } from "../../../Redux/PatientManager/PatientManagerApi"
import FlexibleTypeField, { validateField } from "../../Basics/FieldComponents/FlexibleTypeFields"
import { WarnMessage } from "../../Basics/WarnAndErrors/Noninteractive"
import { useSelector } from "react-redux"
import { RootState } from "../../../Redux/ReduxStore"


let initialFieldList: IFormField[] = [
    {field_id: '1', field_name: 'First Name', field_type: 'str', field_value: '', field_mandatory: false},
    {field_id: '2', field_name: 'Last Name', field_type: 'str', field_value: '', },
    {field_id: '3', field_name: 'Date of Birth', field_type: 'date', field_value: ''},
    {field_id: '4', field_name: 'Sex', field_type: 'enum', field_value: '', enum_values: ['male', 'female', 'unknown']},
    {field_id: '5', field_name: 'Identifier', field_type: 'fieldList', field_value: '', add_new_field_button: 'Add Identifyer' ,field_list_values: [
        // {field_id: '1', field_name: 'PIZ', field_type: 'int', field_value: ''}
        {field_id: '1', field_name: 'piz', field_type: 'float', field_value: '', field_regex_restriction: new RegExp('^\\d{8}$'), field_mandatory: true},
    ] },
    // {field_id: '5', field_name: '', field_type: '', field_value: '', }
]



/**
 * Component representing the core data view for a patient.
*
* This component is responsible for rendering the patient core data entry fields
* and action buttons for creating a new patient. It manages the state for error entries
* and the list of fields being edited.
*
* @param props - The properties for the `PatientCoreDataView` component.
* @param props.setView - A function to update the current view in the parent component.
*
* @returns A React component that renders the patient core data view.
*/

interface IPatientCoreDataViewProps {
    setView?: (view: ReactNode) => void
    isNewPatient?: boolean
}
export default function PatientCoreDataView(props: IPatientCoreDataViewProps) {
    const [errorEntryList, setErrorEntryList] = useState<string[]>([])
    const [fieldList, setFieldList] = useState(initialFieldList)
    const patientData = useSelector((state: RootState) => state.patientManager.curPatient)

    useEffect(() => {
        if (!props.isNewPatient && patientData) {
            const filledFields = patientCoreToPatientForm(patientData, initialFieldList)
            setFieldList(filledFields)
            console.log(filledFields);
        }
    }, [patientData])

    // if (!props.isNewPatient) {
    //     console.log(patientData)
    //     if (patientData) {
    //         const filledFields = patientCoreToPatientForm(patientData, initialFieldList)
    //         setFieldList(filledFields)
    //         console.log(filledFields);
    //     }
        
        
    // }

    return(
            <Stack>
                
                <EntryFields 
                    errorEntryList={errorEntryList}
                    setErrorEntryList={setErrorEntryList}
                    fieldList={fieldList}
                    setFieldList={setFieldList}
                />
                <NewPatientButtons setView={props.setView} fieldList={fieldList}/>
            </Stack>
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
    setView?: (view: ReactNode) => void
    fieldList: IFormField[]
}

function NewPatientButtons(props: INewPatientButtonsProps) {
    // const [openDialog, setOpenDialog] = useState(null)
    const [dialogText, setDialogText] = useState<string | null>(null)
    const [postPatientData] = usePostPatientDataMutation()


    // transforms the data from the form to the patient core data
    // and checks if the data is valid
    // if not, it shows a warning message
    // if valid, it sends the data to the backend
    const transformData = () => {
        let errors = new Set<string>()
        props.fieldList.forEach((field) => {
            const hasError = validateField(field)
            if (hasError) {
                errors.add(hasError)
            }
        })

        console.log(props.fieldList);
        
        const errorFields = [...errors].join(", ")
        if (Boolean(errorFields)) {
            let errorText = "Some fields are not valid. Please correct them before saving: \n"
            errorText += errorFields
            setDialogText(errorText)
        } else {
            const newPatientCore = patientFormToPatientCore(props.fieldList)
            console.log(newPatientCore);
            
            postPatientData({ patientData: newPatientCore })
            // if (props.setView)
            //     props.setView(null)
        }
        
    }

    return (
        <Box sx={{ display: 'flex', flexDirection: 'row', pt: 2 }}>
            <Button
                variant="outlined"
                onClick={() => {
                    if (props.setView)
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
