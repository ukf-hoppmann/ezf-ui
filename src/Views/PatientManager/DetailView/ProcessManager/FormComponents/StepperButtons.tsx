import { Box, Button } from "@mui/material"
import React from "react"
import postLog from "../../../../../General/Logging/logger"
import { IPatientCore } from "../../../../../Redux/Entities/CorePatientEntities"
import { IAlertInfo } from "../../../../../Redux/Entities/ModalEntities"
import { IForm, IProcess } from "../../../../../Redux/Entities/ProcessManagerEntities"
import { setAlertMessage } from "../../../../../Redux/LoggingAndUserinteractions/UserAlertModalSlice"
import { usePostProcessFormValuesMutation } from "../../../../../Redux/PatientManager/PatientManagerApi"
import { setIsFormPersisted } from "../../../../../Redux/PatientManager/PatientManagerSlice"
import { useAppDispatch } from "../../../../../Redux/ReduxStore"
import logger from "../../../../../General/Logging/logger"

interface StepperButtonsProps{
    handleFormChange: (formId: string) => void
    curPatient: IPatientCore | null
    curProcess: IProcess | null
    curForm: IForm | null
    isNewProcess: boolean
}

export default function StepperButtons(props: StepperButtonsProps) {
    const { curPatient, curProcess, curForm } = props
    const [postFormValues, {isSuccess}] = usePostProcessFormValuesMutation()
    // const [postFormValues] = usePostProcessFormValuesMutation()
    const dispatch = useAppDispatch()
    const [isLastForm, setIsLastForm] = React.useState<boolean>(false)
    
    React.useEffect(() => {
        setIsLastForm(props.curForm?.form_position === (props.curProcess?.forms?.length ?? 0) - 1)
    }, [props.curForm])

    // if form is successfully persisted set it to be persisted
    React.useEffect(() => {
        if (isSuccess) {
            dispatch(setIsFormPersisted(true))
        }
    }, [isSuccess])


    const handleSave = () => {
        // persists the current form
        if (curPatient != null && curPatient.id && curProcess != null && curForm != null ) {
            const postArgs = {
                isNew: props.isNewProcess,
                processValueId: curProcess.process_value_id ?? null,
                patientId: curPatient.id,
                processId: curProcess.process_id,
                form: curForm
            }

            postFormValues(postArgs).unwrap()
            .then((response) => {
                if (response) {

                    logger({
                        logLevel: 'info',
                        element: "stepper_buttons",
                        action: "Persisting Form: " + postArgs.processValueId,
                        logMessage: response.userMessage
                    })

                    let alertObject: IAlertInfo = structuredClone(response)
                    alertObject.alertType = "error"
                    dispatch(setAlertMessage({alertObject}))
                }
            })
        }
    }


    const handleNext = () => {
        // load next form field
        if (curProcess && curProcess.forms && curForm) {
            if (curForm.form_position + 1 < curProcess.forms.length) {
                let nextForm = curProcess.forms.find((element) => element.form_position == curForm.form_position + 1)
                if (nextForm != null) {
                    props.handleFormChange(nextForm.form_id)
                }
            }
        }
    };



    const handleBack = () => {
        if (curProcess && curProcess.forms && curForm) {
            if (curForm.form_position !== 0) {
                let lastForm = curProcess.forms.find((element) => element.form_position === curForm.form_position - 1)
                if (lastForm != null) {
                    props.handleFormChange(lastForm.form_id)
                } 
            }
        }
    }


    return (
        <Box sx={{ display: 'flex', flexDirection: 'row', pt: 2 }}>
            <Button
                disabled={props.curForm?.form_position === 0}
                onClick={handleBack}
                sx={{ mr: 1 }}
            >
                Back
            </Button>

            <Box sx={{ flex: '1 1 auto' }} />

            <Button
                onClick={handleSave}
            >
                Save
            </Button>

            <Box sx={{ flex: '1 1 auto' }} />

            <Button
                onClick={() => {
                    if (isLastForm){
                        handleSave()
                    } else {
                        handleSave()
                        handleNext()
                    }
                }}
            >
                {isLastForm ? 'Save' : 'Save & Next'}
            </Button>
        </Box>
    )
}


