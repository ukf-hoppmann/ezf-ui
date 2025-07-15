import { Box, Button, Grid2, Stack } from "@mui/material"
import { ReactNode, useEffect, useState } from "react"
import { useSelector } from "react-redux"
// import { IPatientCore } from "../../../../../../Redux/Entities/CorePatientEntities"
import postLog from "../../../../General/Logging/logger"
import { IPatientCore } from "../../../../Redux/Entities/CorePatientEntities"
import { IFormField } from "../../../../Redux/Entities/ProcessManagerEntities"
import { setAlertMessage } from "../../../../Redux/LoggingAndUserinteractions/UserAlertSlice"
import { usePostPatientDataMutation } from "../../../../Redux/PatientManager/PatientManagerApi"
import { setCurPatient } from "../../../../Redux/PatientManager/PatientManagerSlice"
import { RootState, useAppDispatch } from "../../../../Redux/ReduxStore"
import FlexibleTypeField, { validateField } from "../../PatientDetail/ProcessManager/FieldComponents/FlexibleTypeFields"
import { patientCoreToPatientForm, patientFormToPatientCore } from "./PatientCoreToForm"
import { IAlert } from "../../../../Redux/Entities/ErrorEntities"



export let fieldNames = {
    firstName: 'First Name',
    lastName: 'Last Name',
    dob: 'Date of Birth',
    sex: 'Sex',
    identifier: 'Identifier',
    piz: 'PIZ'
}

let initialFieldList: IFormField[] = [
    {field_id: '1', field_name: fieldNames.firstName, field_type: 'str', field_value: '', field_regex_validation: new RegExp('^\\S.*$') , field_mandatory: true, field_label: fieldNames.firstName},
    {field_id: '2', field_name: fieldNames.lastName, field_type: 'str', field_value: '', field_regex_validation: new RegExp('^\\S.*$'), field_mandatory: true, field_label: fieldNames.lastName},
    {field_id: '3', field_name: fieldNames.dob, field_type: 'date', field_value: '', field_mandatory: true, restriction_dateField_min_date: 'today', field_label: fieldNames.dob},
    {field_id: '4', field_name: fieldNames.sex, field_type: 'enum', field_value: '', enum_values: ['male', 'female', 'unknown'], field_mandatory: true, field_label: fieldNames.sex},
    {field_id: '5', field_name: fieldNames.piz, field_type: 'str', field_value: '', field_regex_validation: new RegExp('^\\d{8}$'), field_mandatory: true, field_regex_restriction: new RegExp('^\\d*$'), field_label: fieldNames.piz},
    // {field_id: '5', field_name: fieldNames.identifier, field_type: 'fieldList', field_value: '', enum_values: ['str'], field_list_values: [
    //     {field_id: '1', field_name: fieldNames.piz, field_type: 'str', field_value: '', field_regex_validation: new RegExp('^\\d{8}$'), field_mandatory: true, field_regex_restriction: new RegExp('^\\d*$')},
    // ]},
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
    setView: (view: ReactNode) => void
}
export default function PatientCoreDataView(props: IPatientCoreDataViewProps) {
    const [errorEntryList, setErrorEntryList] = useState<string[]>([])
    const [fieldList, setFieldList] = useState(initialFieldList)
    const patientData = useSelector((state: RootState) => state.patientManager.curPatient)
    const isNewPatient = useSelector((state: RootState) => state.patientManager.isNewPatient)

    useEffect(() => {
        if (isNewPatient) {
            setFieldList(initialFieldList)
        } else if (patientData) {
            const filledFieldList = patientCoreToPatientForm(patientData, initialFieldList)
            setFieldList(filledFieldList)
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
                <CoreDataViewButtons setView={props.setView} fieldList={fieldList} curPatient={patientData ?? undefined} isNewPatient={isNewPatient} />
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



interface ICoreDataViewButtonsProps {
    setView: (view: ReactNode) => void
    fieldList: IFormField[]
    curPatient?: IPatientCore
    isNewPatient: boolean
}

function CoreDataViewButtons(props: ICoreDataViewButtonsProps) {
    const [postPatientData] = usePostPatientDataMutation()
    const dispatch = useAppDispatch()


    // useEffect(() => {
    //     console.log(returnData);
    // }, [returnData])
    // // console.log("HERE");
    
    // // useEffect(() => {
    // //     console.log("Data has changed");
    // //     console.log(error);
    // // }, [error])

    // // useEffect(() => {
    // //     console.log("IsSuccess");
    // //     console.log(isSuccess);
    // // }, [isSuccess])

    // // useEffect(() => {
    // //     console.log("status");
    // //     console.log(status);
    // // }, [status])

    // useEffect(() => {
    //     if (returnData != null)
    //         console.log(returnData);
        
    // }, [returnData])

    // transforms the data from the form to the patient core data
    // and checks if the data is valid
    // if not, it shows a warning message
    // if valid, it sends the data to the backend
    const saveButtonAction = () => {

        let errors = new Set<string>()
        props.fieldList.forEach((field) => {
            const hasError = validateField(field)
            if (hasError) {
                errors.add(hasError)
            }
        })

        const errorFields = [...errors].join(", ")
        if (Boolean(errorFields)) {
            let errorText = "Some fields are not valid. Please correct them before saving."
            // errorText += errorFields
            const alertObject: IAlert = {
                alertType: "error",
                userMessage: errorText,
                detailedMessage: "Please check the fields: " + errorFields
            }
            dispatch(setAlertMessage({alertObject}))
        } else {
            let patientCore
            if (props.curPatient){
                patientCore = patientFormToPatientCore(props.fieldList, structuredClone(props.curPatient))
            } else (
                patientCore = patientFormToPatientCore(props.fieldList, )
            )

            postPatientData({ patientData: patientCore, isNew: props.isNewPatient })
            .unwrap()
            .then((response) => {
                if (response != "") {
                    postLog({
                        logLevel: 'info',
                        logInfo: {
                            action: "Persist patient: " + patientCore.id,
                            message: response
                        }
                    })
                    const alertObject: IAlert = {
                        alertType: "error",
                        userMessage: "An error occurred while saving the patient data.",
                        detailedMessage: response
                    }
                    dispatch(setAlertMessage({alertObject}))
                } else {
                dispatch(setCurPatient(patientCore))
                props.setView(null)

                }
            })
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
                    saveButtonAction()
                }}
            >
                Save
            </Button>
        </Box>
    )
}
