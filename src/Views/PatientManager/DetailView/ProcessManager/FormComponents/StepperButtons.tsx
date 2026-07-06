import { Box, Button } from "@mui/material"
import React from "react"
import { useTranslation } from "react-i18next"
import logger from "../../../../../General/Logging/logger"
import { usePostProcessFormValuesMutation } from "../../../../../Redux/Api/PatientManager/PatientManagerApi"
import { setIsFormPersisted } from "../../../../../Redux/Api/PatientManager/PatientManagerSlice"
import { IPatientCore } from "../../../../../Redux/Entities/CorePatientEntities"
import { IForm, IFormField, IProcess } from "../../../../../Redux/Entities/ProcessManagerEntities"
import { useAlertModal } from "../../../../../Redux/LoggingAndUserinteractions/UserAlertModalSlice"
import { useAppDispatch } from "../../../../../Redux/ReduxStore"
import { prepareSeleniumIdProps, SeleniumIds } from "../../../../../Tests/Selenium/GeneralHelper/SeleniumIds"
import { validateForm } from "../Utils/validateEntries"

/**
 * Props for the StepperButtons component.
 * The stepper buttons include back next and save
 *
 * @property handleFormChange - Callback function invoked when the form changes. Receives the new form's ID as a parameter.
 * @property curPatient - The currently selected patient, or null if no patient is selected.
 * @property curProcess - The currently selected process, or null if no process is selected.
 * @property curForm - The currently selected form, or null if no form is selected.
 * @property isNewProcess - Indicates whether the current process is a new process.
 */
interface StepperButtonsProps{
    handleFormChange: (formId: string) => void
    curPatient: IPatientCore | null
    curProcess: IProcess | null
    curForm: IForm | null
    isNewProcess: boolean
}

export default function StepperButtons(props: StepperButtonsProps) {
    const { curPatient, curProcess, curForm, isNewProcess } = props
    const dispatch = useAppDispatch()
    const [isLastForm, setIsLastForm] = React.useState<boolean>(false)
    const { t } = useTranslation();
    const {saveForm} = useSaveForm()


    React.useEffect(() => {
        setIsLastForm(props.curForm?.form_position === (props.curProcess?.forms?.length ?? 0) - 1)
    }, [props.curForm])

    // handle saving the form
    const handleSave = async () => {

        const saveSuccessful = await saveForm({
            curForm: curForm,
            curProcess: curProcess,
            curPatient: curPatient,
            isNewProcess: isNewProcess,
        })

        if (saveSuccessful) {
            dispatch(setIsFormPersisted(true))
        }
    }


    // load next form field
    const handleNext = () => {
        if (curProcess && curProcess.forms && curForm) {
            if (curForm.form_position + 1 < curProcess.forms.length) {
                let nextForm = curProcess.forms.find((element) => element.form_position == curForm.form_position + 1)
                if (nextForm != null) {
                    props.handleFormChange(nextForm.form_id)
                }
            }
        }
    };


    // go back to the last field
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
                {t('general.buttons.goBack')}
            </Button>

            <Box sx={{ flex: '1 1 auto' }} />

            <Button
                onClick={handleSave}
            >
                {t('general.buttons.save')}
            </Button>

            <Box sx={{ flex: '1 1 auto' }} />

            <Button
                {...prepareSeleniumIdProps(SeleniumIds.process.rootFormSaveButton)}
                onClick={() => {
                    if (isLastForm){
                        handleSave()
                    } else {
                        handleSave()
                        handleNext()
                    }
                }}
            >
                {!isLastForm ? t('general.buttons.saveNext') : null}
            </Button>
        </Box>
    )
}







export interface saveFormProps {
    curForm: IForm | null
    curProcess: IProcess | null
    curPatient: IPatientCore | null
    isNewProcess: boolean
}

export function useSaveForm() {

    const {t} = useTranslation()
    const {openAlertModal} = useAlertModal()
    const dispatch = useAppDispatch()
    const [postFormValues] = usePostProcessFormValuesMutation()


    const saveForm = async (props: saveFormProps): Promise<boolean> => {
        
        const { curForm, curProcess, curPatient} = props

        
        // handle not initialized boolean values
        // Set all boolean fields with null field_value to false

        let curFormCopy = structuredClone(curForm)
        // if (!curFormCopy) return false
        if (!curPatient?.id || !curProcess || !curFormCopy) return false

        // validate if all field meet all requirements 
        // if not give feedback
        const formValidationResult = validateForm(curFormCopy)
        const userMessage = () => {
            const bulletPoints = [...formValidationResult.errorSet]
                .map((error) => `• ${error}`)
                .join('\n');
            return (
                t('errors.validationErrors.userMessage') +
                '\n\n' +
                bulletPoints
            );
        }

        if (!formValidationResult.isValid) {
            openAlertModal({
                alertType: "error",
                userMessage: userMessage()
            })
            return false
        }


        

        if (curFormCopy && curFormCopy.form_fields) {
            curFormCopy.form_fields = curFormCopy.form_fields.map((field: IFormField) => {
            if (field.field_type === "bool" && field.field_value === null) {
                return { ...field, field_value: false }
            }
            return field
            })
        }
        
        // persists the current form
        // If error print to scree via Alert modal
        // else if form update cur form && remove extensions
        const postArgs = {
            isNew: props.isNewProcess,
            processValueId: curProcess.process_value_id ?? null,
            patientId: curPatient.id,
            processId: curProcess.process_id,
            form: curFormCopy
        }

        try {
            const response = await postFormValues(postArgs).unwrap()

            if (response) {
                logger({
                    logLevel: 'info',
                    element: "stepper_buttons",
                    action: "Persisting Form: " + postArgs.processValueId,
                    message: response.userMessage
                })

                openAlertModal({
                    alertType: "error",
                    userMessage: response.userMessage
                })

                return false
            }

            // Check field_extensions and set to undefined, then dispatch to Redux
            if (curFormCopy && curFormCopy.form_fields) {
                curFormCopy.form_fields = curFormCopy.form_fields.map((field: IFormField) => {
                    if (field.field_extensions) {
                        return { ...field, field_extensions: undefined }
                    }
                    return field
                })
            }

            dispatch(setIsFormPersisted(true))

            return true

        } catch (error: any) {
            openAlertModal({
                alertType: "error",
                userMessage: error
            })

            return false
        }
    }

    return {saveForm}
        
}