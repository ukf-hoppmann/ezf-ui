import { Box, Button, Grid, Stack } from "@mui/material"
import { ReactNode, useEffect, useState } from "react"
import { useTranslation } from "react-i18next"
import { useSelector } from "react-redux"
import logger, { objectLogger } from "../../../../../General/Logging/logger"
import i18n from "../../../../../i18n"
import { usePostPatientDataMutation } from "../../../../../Redux/Api/PatientManager/PatientManagerApi"
import { setCurPatient } from "../../../../../Redux/Api/PatientManager/PatientManagerSlice"
import { IPatientCore } from "../../../../../Redux/Entities/CorePatientEntities"
import { IFormField } from "../../../../../Redux/Entities/ProcessManagerEntities"
import { RootState, useAppDispatch } from "../../../../../Redux/ReduxStore"
import { SeleniumIds } from "../../../../../Tests/Selenium/GeneralHelper/SeleniumIds"
import { FlexibleTypeField } from "../../../DetailView/ProcessManager/FieldComponents/FlexibleTypeFields"
import { validateField } from "../../../DetailView/ProcessManager/Utils/validateEntries"
import { initialFieldList, patientCoreToPatientForm, patientFormToPatientCore } from "./PatientCoreToForm"
import { useModals } from "../../../../Basics/RootLayout/Modals/ModalProvider"
import useRecursiveFormApi from "../../../DetailView/ProcessManager/FieldComponents/RecursiveForms/RecursiveFormApi"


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
    const {t} = useTranslation()

    const isNewPatient = useSelector((state: RootState) => state.patientManager.isNewPatient)


    useEffect(() => {
        if (patientData) {
            const filledFieldList = patientCoreToPatientForm({patientCore: patientData, initialFieldList, translation: t})
            setFieldList(filledFieldList)
        }
    }, [patientData, i18n.language])
    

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
                            parentForm={null}
                            field={element}
                            persistField={persistField}
                            recursiveFormController={useRecursiveFormApi()}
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
    const {t} = useTranslation()
    const {openAlert} = useModals()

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
            
            openAlert({
                alertType: "error",
                userMessage: t('errors.validationErrors.userMessage'),
                detailedMessage: t('errors.validationErrors.errorFields') + errorFields
            })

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

                    openAlert({
                        alertType: "error",
                        userMessage: response.userMessage,
                        detailedMessage: response.detailedMessage
                    })

                } else {
                    dispatch(setCurPatient({patient: patientCore, isNew: false}))
                    props.setView(null)
                }
            })
        }
        
    }

    return (
        <Box sx={{ display: 'flex', flexDirection: 'row', pt: 2 }}>
            <Button
                data-seleniumtestid={SeleniumIds.patientOverview.cancelButton}
                variant="outlined"
                onClick={() => {
                    dispatch(setCurPatient({patient: null, isNew: false}))
                    props.setView(null)
                }}
            >
                {t('general.buttons.cancel')}
            </Button>

            <Box sx={{ flex: '1 1 auto' }} />
            
            <Button
                data-seleniumtestid={SeleniumIds.patientOverview.saveButton}
                variant="outlined"
                onClick={() => {
                    saveButtonAction()
                }}
            >
                {t('general.buttons.save')}
            </Button>
        </Box>
    )
}
