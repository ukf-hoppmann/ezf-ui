import { Box, Button, Grid, Stack } from "@mui/material"
import { ReactNode, useEffect, useState } from "react"
import { useSelector } from "react-redux"
import logger, { objectLogger } from "../../../../../General/Logging/logger"
import { IPatientCore } from "../../../../../Redux/Entities/CorePatientEntities"
import { IAlertInfo } from "../../../../../Redux/Entities/ModalEntities"
import { createNewFieldOption, IEnumOption, IFieldOption, IFormField } from "../../../../../Redux/Entities/ProcessManagerEntities"
import { setAlertMessage } from "../../../../../Redux/LoggingAndUserinteractions/UserAlertModalSlice"
import { usePostPatientDataMutation } from "../../../../../Redux/Api/PatientManager/PatientManagerApi"
import { setCurPatient } from "../../../../../Redux/Api/PatientManager/PatientManagerSlice"
import { RootState, useAppDispatch } from "../../../../../Redux/ReduxStore"
import { patientCoreToPatientForm, patientFormToPatientCore } from "./PatientCoreToForm"
import { validateField } from "../../../DetailView/ProcessManager/Utils/validateEntries"
import { FlexibleTypeField } from "../../../DetailView/ProcessManager/FieldComponents/FlexibleTypeFields"



export let fieldNames = {
    firstName: 'First Name',
    lastName: 'Last Name',
    dob: 'Date of Birth',
    sex: 'Sex',
    identifier: 'Identifier',
    piz: 'PIZ'
}

// function getFieldMap({translation}: {translation: (key: string) => string}){
//     return {
//         firstName: {key: 'firstName', label: translation('overviewView.patientOverview.patientTable.firstName')},
//         lastName: {key: 'lastName', label: translation('overviewView.patientOverview.patientTable.lastName')},
//         dob: {key: 'dob', label: translation('overviewView.patientOverview.patientTable.dob')},
//         sex: {key: 'sex', label: translation('overviewView.patientOverview.patientTable.sex')},
//         // identifier: {key: 'identifier', label: translation('overviewView.patientOverview.patientTable.identifier')},
//         piz: {key: 'piz', label: translation('overviewView.patientOverview.patientTable.piz')}
//     }
// }

let sexOptions: IEnumOption[] = [
    {id: "male", active: true, option: "male", position: 0},
    {id: "female", active: true, option: "female", position: 0},
    {id: "unknown", active: true, option: "unknown", position: 0}
]

let fieldOptions: IFieldOption[] = [
    createNewFieldOption('requiredField', 'true')
]



let initialFieldList: IFormField[] = [
    {field_id: '1', field_name: fieldNames.firstName, field_type: 'str', field_value: '', field_regex_validation: new RegExp('^\\S.*$') , field_label: fieldNames.firstName, active: true, field_order: 0, field_options: fieldOptions},
    {field_id: '2', field_name: fieldNames.lastName, field_type: 'str', field_value: '', field_regex_validation: new RegExp('^\\S.*$'), field_label: fieldNames.lastName, active: true, field_order: 1, field_options: fieldOptions},
    {field_id: '3', field_name: fieldNames.dob, field_type: 'date', field_value: '', restriction_dateField_min_date: 'today', field_label: fieldNames.dob, active: true, field_order: 2, field_options: fieldOptions},
    {field_id: '4', field_name: fieldNames.sex, field_type: 'enum', field_value: '', enum_options: sexOptions, field_label: fieldNames.sex, active: true, field_order: 3, field_options: fieldOptions},
    {field_id: '5', field_name: fieldNames.piz, field_type: 'str', field_value: '', field_regex_validation: new RegExp('^\\d{8}$'), field_regex_restriction: new RegExp('^\\d*$'), field_label: fieldNames.piz, active: true, field_order: 4, field_options: fieldOptions},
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

export function PatientCoreDataView(props: IPatientCoreDataViewProps) {
    const [fieldList, setFieldList] = useState(initialFieldList)
    const patientData = useSelector((state: RootState) => state.patientManager.curPatient)

    const isNewPatient = useSelector((state: RootState) => state.patientManager.isNewPatient)


    useEffect(() => {
        if (patientData) {
            const filledFieldList = patientCoreToPatientForm(patientData, initialFieldList)
            setFieldList(filledFieldList)
        }
    }, [patientData])
    

    return(
        <Stack>
            <EntryFields 
                fieldList={fieldList}
                setFieldList={setFieldList}
            />
            <CoreDataViewButtons setView={props.setView} fieldList={fieldList} curPatient={patientData ?? undefined} isNewPatient={isNewPatient} />
        </Stack>
    )
}



interface IEntryFields {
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
        <Grid container>

            {props.fieldList.map((element) => {
                
                return (
                    <Grid size= {12} sx={{p:1}} key={element.field_id}>
                        <FlexibleTypeField
                            field={element}
                            persistField={persistField}
                        />
                    </Grid>
                )
            })}
        </Grid>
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

    // transforms the data from the form to the patient core data
    // and checks if the data is valid
    // if not, it shows a warning message
    // if valid, it sends the data to the backend
    const saveButtonAction = () => {

        let errors = new Set<string>()
        props.fieldList.forEach((field) => {
            const {isValid, errorSet} = validateField(field)
            if (!isValid) {
                errorSet.forEach((e: string) => errors.add(e))
            }
        })

        const errorFields = [...errors].join(", ")
        if (Boolean(errorFields)) {
            let errorText = "Some fields are not valid. Please correct them before saving."
            const alertObject: IAlertInfo = {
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

            // post patient data to the backend
            // if the patient is new, it will create a new patient
            // if the patient already exists, it will update the patient data
            // if the post request is successful, it will set the current patient in the redux store
            // if the post request fails, it will show an error message
            postPatientData({ patientData: patientCore, isNew: props.isNewPatient })
            .unwrap()
            .then((response: any) => {

                objectLogger({
                    logObject: response,
                    logLevel: 'debug',
                    message: "Response from posting patient data",
                    screen: true,
                })

                if (response) {
                    logger({
                        logLevel: 'info',
                        element: "patient_core_data_view",
                        action: "Persist patient: " + patientCore.id,
                        message: response.userMessage,
                        screen: false
                    })

                    let alertObject: IAlertInfo = structuredClone(response)
                    alertObject.alertType = 'error'
                    dispatch(setAlertMessage({ alertObject: alertObject }))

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
                data-seleniumtestid="seleniumId-PatientCoreDataViewCancelButton"
                variant="outlined"
                onClick={() => {
                    dispatch(setCurPatient(null))
                    props.setView(null)
                }}
            >
                Cancel
            </Button>

            <Box sx={{ flex: '1 1 auto' }} />
            
            <Button
                data-seleniumtestid="seleniumId-PatientCoreDataViewSaveButton"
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
