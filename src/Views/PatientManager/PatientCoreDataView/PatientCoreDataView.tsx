import { Box, Button, Grid2, Stack } from "@mui/material"
import { ReactNode, useEffect, useState } from "react"
import { useSelector } from "react-redux"
import { patientCoreToPatientForm, patientFormToPatientCore } from "../../../General/DataMapper/PatientCoreToForm"
import { IPatientCore } from "../../../Redux/Entities/CorePatientEntities"
import { IFormField } from "../../../Redux/Entities/ProcessManagerEntities"
import { useAppDispatch } from "../../../Redux/GetSelectors"
import { usePostPatientDataMutation } from "../../../Redux/PatientManager/PatientManagerApi"
import { setCurPatient } from "../../../Redux/PatientManager/PatientManagerSlice"
import { RootState } from "../../../Redux/ReduxStore"
import FlexibleTypeField, { validateField } from "../../Basics/FieldComponents/FlexibleTypeFields"
import { WarnMessage } from "../../Basics/WarnAndErrors/Noninteractive"



export let fieldNames = {
    firstName: 'First Name',
    lastName: 'Last Name',
    dob: 'Date of Birth',
    sex: 'Sex',
    identifier: 'Identifier',
    piz: 'piz'
}

let initialFieldList: IFormField[] = [
    {field_id: '1', field_name: fieldNames.firstName, field_type: 'str', field_value: '', field_regex_validation: new RegExp('^\\w+$') , field_mandatory: true},
    {field_id: '2', field_name: fieldNames.lastName, field_type: 'str', field_value: '', field_regex_validation: new RegExp('^\\w+$'), field_mandatory: true},
    {field_id: '3', field_name: fieldNames.dob, field_type: 'date', field_value: '', field_mandatory: true},
    {field_id: '4', field_name: fieldNames.sex, field_type: 'enum', field_value: '', enum_values: ['male', 'female', 'unknown'], field_mandatory: true},
    {field_id: '5', field_name: fieldNames.piz, field_type: 'str', field_value: '', field_regex_validation: new RegExp('^\\d{8}$'), field_mandatory: true, field_regex_restriction: new RegExp('^\\d*$')},
    // {field_id: '5', field_name: fieldNames.identifier, field_type: 'fieldList', field_value: '', add_new_field_button: 'Add Identifyer' ,enum_values: ['str'], field_list_values: [
    //     {field_id: '1', field_name: fieldNames.piz, field_type: 'str', field_value: '', field_regex_validation: new RegExp('^\\d{8}$'), field_mandatory: true, field_regex_restriction: new RegExp('^\\d*$')},
    // ] },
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
        }
    }, [patientData])


    return(
            <Stack>
                
                <EntryFields 
                    errorEntryList={errorEntryList}
                    setErrorEntryList={setErrorEntryList}
                    fieldList={fieldList}
                    setFieldList={setFieldList}
                />
                {props.isNewPatient
                ? <NewPatientButtons setView={props.setView} fieldList={fieldList} />
                : <NewPatientButtons setView={props.setView} fieldList={fieldList} curPatient={patientData ?? undefined} />
                }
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
    curPatient?: IPatientCore
}

function NewPatientButtons(props: INewPatientButtonsProps) {
    // const [openDialog, setOpenDialog] = useState(null)
    const [dialogText, setDialogText] = useState<string | null>(null)
    const [postPatientData] = usePostPatientDataMutation()
    const dispatch = useAppDispatch()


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

        const errorFields = [...errors].join(", ")
        if (Boolean(errorFields)) {
            let errorText = "Some fields are not valid. Please correct them before saving: \n"
            errorText += errorFields
            setDialogText(errorText)
        } else {
            let patientCore
            if (props.curPatient){
                patientCore = patientFormToPatientCore(props.fieldList, structuredClone(props.curPatient))
            } else (
                patientCore = patientFormToPatientCore(props.fieldList, )
            )

            dispatch(setCurPatient(patientCore))
            postPatientData({ patientData: patientCore })
            if (props.setView)
                props.setView(null)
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
                }}
            >
                Save
            </Button>
            <WarnMessage
                text={dialogText ?? ''}
                isOpen={Boolean(dialogText)}
                setOpen={setDialogText}
            />
        </Box>
    )
}
