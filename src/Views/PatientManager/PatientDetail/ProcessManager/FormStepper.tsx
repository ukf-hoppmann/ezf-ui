/**
 * FormStepper Component
 * 
 * This component renders a stepper-based form navigation system for managing processes and forms.
 * It supports both new processes and existing processes for a patient. The component fetches and 
 * displays forms dynamically based on the current process and patient data.
 * 
 * @param props - The properties for the FormStepper component.
 * @param props.isNewProcess - A boolean indicating whether the process is new or existing.
 * 
 * @returns A React component that renders the form stepper, form fields, and navigation buttons.
 */

/**
 * StepperComponent
 * 
 * This sub-component renders the stepper navigation for the forms in the current process.
 * 
 * @param props - The properties for the StepperComponent.
 * @param props.curProcess - The current process object containing form details.
 * @param props.curForm - The current form object being displayed.
 * @param props.setCurFormId - A function to update the current form ID.
 * 
 * @returns A React component that renders the stepper navigation.
 */

/**
 * StepperButtons
 * 
 * This sub-component renders the navigation buttons (Back, Save, Next) for the form stepper.
 * 
 * @param props - The properties for the StepperButtons component.
 * @param props.setCurFormId - A function to update the current form ID.
 * @param props.curPatient - The current patient object.
 * @param props.curProcess - The current process object.
 * @param props.curForm - The current form object being displayed.
 * 
 * @returns A React component that renders the navigation buttons for the stepper.
 */

/**
 * FormFields
 * 
 * This sub-component renders the fields of the current form dynamically based on the form's structure.
 * 
 * @param props - The properties for the FormFields component.
 * @param props.curForm - The current form object containing the fields to be displayed.
 * 
 * @returns A React component that renders the form fields.
 */

/**
 * FlexibleTypeField
 * 
 * This sub-component dynamically renders a form field based on its type (e.g., date, boolean, integer, etc.).
 * 
 * @param props - The properties for the FlexibleTypeField component.
 * @param props.field - The form field object containing metadata about the field (type, value, etc.).
 * 
 * @returns A React component that renders the appropriate input field for the given form field type.
 */
import { CheckCircle, Circle, ErrorOutline } from '@mui/icons-material';
import { Grid2, Stack, StepButton } from '@mui/material';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Stepper from '@mui/material/Stepper';
import * as React from 'react';
import { useSelector } from 'react-redux';
import { IPatientCore } from '../../../../Redux/Entities/CorePatientEntities';
import { IForm, IFormField, IProcess } from '../../../../Redux/Entities/ProcessManagerEntities';
import { setAlertMessage } from '../../../../Redux/LoggingAndUserinteractions/UserAlertSlice';
import { useLazyGetFormByIdQuery, usePostProcessFormValuesMutation } from '../../../../Redux/PatientManager/PatientManagerApi';
import { setCurForm, setFormField, setIsFormPersisted } from '../../../../Redux/PatientManager/PatientManagerSlice';
import { RootState, useAppDispatch } from '../../../../Redux/ReduxStore';
import { slotPropsChoices, sxBuilder } from '../../../../Redux/Styling/SlotProps';
import FlexibleTypeField from './FieldComponents/FlexibleTypeFields';
import postLog from '../../../../General/Logging/logger';
import { IAlert } from '../../../../Redux/Entities/ErrorEntities';

export default function FormStepper() {
    const dispatch = useAppDispatch()

    const curPatient = useSelector((state: RootState) => state.patientManager.curPatient)
    const curProcess = useSelector((state: RootState) => state.patientManager.curProcess)
    const isNewProcess = useSelector((state: RootState) => state.patientManager.isNewProcess)
    const curForm = useSelector((state: RootState) => state.patientManager.curForm)
    const [fetchForm, {data: fetchedFormData}] = useLazyGetFormByIdQuery()


    // if the process changes, set first formId
    React.useEffect(() => {
        if (curProcess?.forms && curProcess?.current_step){
            handleFormChange(curProcess.forms[curProcess.current_step -1].form_id)
        }
        
        // if (curProcess && curProcess.forms && curProcess.forms.length > 0) {
        //     handleFormChange(curProcess.forms[0].form_id)
        // }
    }, [curProcess])


    const handleFormChange = (newFormId: string) => {
        // if process is new fetch template else fetch by processValueId

        if (isNewProcess && curProcess){
            fetchForm({isTemplate: true, fetchId: curProcess.process_id, formId: newFormId})
        } else if (curProcess?.process_value_id) {
            fetchForm({isTemplate: false, fetchId: curProcess.process_value_id, formId: newFormId})
        }
    }


    React.useEffect(() => {
        if (fetchedFormData != null) {
            dispatch(setCurForm(fetchedFormData ?? null))
        }
    }, [fetchedFormData])


    return (
        (!curProcess || !curForm) ? <></> :

            <Stack spacing={2}>
                <StepperComponent
                    curForm={curForm}
                    curProcess={curProcess}
                    handleFormChange={handleFormChange}
                />
    
                <FormFields curForm={curForm} />
    
                <StepperButtons
                    isNewProcess={isNewProcess}
                    handleFormChange={handleFormChange}
                    curPatient={curPatient}
                    curProcess={curProcess}
                    curForm={curForm}
                />

            </Stack>
    );
}



// the stepper component is the header of the form
// it contains the stepper and the buttons
// it is used to navigate between the forms
interface StepperElementProps {
    curProcess: IProcess | null
    curForm: IForm | null
    handleFormChange: (formId: string) => void
}
function StepperComponent(props: StepperElementProps) {
    
    return (
        <Box>
            <Stepper
                nonLinear
                activeStep={props.curForm?.form_position}
                alternativeLabel
                sx={sxBuilder([slotPropsChoices.getHiddenOverflow()])}
                
            >
                {props.curProcess?.forms?.map((element) => (
                    // <Step key={element.form_id}>
                        <StepElements
                            key={element.form_id}
                            element={element}
                            handleFormChange={props.handleFormChange}
                        />
                    // </Step>
                ))}
            </Stepper>
        </Box>
    )
}


interface StepElementProps {
    element: IForm
    handleFormChange: (formId: string) => void

}
function StepElements(props: StepElementProps) {
    const { element, handleFormChange } = props
    const isFormPersisted = useSelector((state: RootState) => state.patientManager.isFormPersisted)
    const curForm = useSelector((state: RootState) => state.patientManager.curForm)
    const [stepIcon, setStepIcon] = React.useState<React.ReactNode>(null)

    React.useEffect(() => {
        if (curForm && curForm.form_id === element.form_id) {
            if (isFormPersisted) {
                setStepIcon(<CheckCircle color='success'/>)
            } else {
                setStepIcon(<ErrorOutline color='primary'/>)
            }
        } else {
            setStepIcon(<Circle color='action'/>)
        }

    }, [isFormPersisted, curForm])

    
    
    return (
        <StepButton
            icon={stepIcon}
            onClick={() => handleFormChange(element.form_id)}
            sx={sxBuilder([slotPropsChoices.disableOutline])}
        >
            {element.form_label}
        </StepButton>
    )
}







interface StepperButtonsProps{
    handleFormChange: (formId: string) => void
    curPatient: IPatientCore | null
    curProcess: IProcess | null
    curForm: IForm | null
    isNewProcess: boolean
}

function StepperButtons(props: StepperButtonsProps) {
    const { curPatient, curProcess, curForm } = props
    const [postFormValues, {isSuccess}] = usePostProcessFormValuesMutation()
    // const [postFormValues] = usePostProcessFormValuesMutation()
    const dispatch = useAppDispatch()
    const [isLastForm, setIsLastForm] = React.useState<boolean>(false)
    
    React.useEffect(() => {
        setIsLastForm(props.curForm?.form_position === (props.curProcess?.forms?.length ?? 0) - 1)
    }, [props.curForm])

    // // give Error if data is not stored
    // React.useEffect(() => {
    //     if (isError){
    //         const alertText = "An error occured while saving the data."
    //         dispatch(setAlertMessage({alertText, alertType: 'error'}))
    //     }
    // }, [isError])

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
                if (response != "") {
                    postLog({
                        logLevel: 'info',
                        logInfo: {
                            action: "Persisting Form: " + postArgs.processValueId,
                            message: response
                        }
                    })
                    const alertObject: IAlert = {
                        alertType: "error",
                        userMessage: response,
                        detailedMessage: response
                    }
                    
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



interface FormFieldsProps {
    curForm: IForm | null
}


function FormFields(props: FormFieldsProps) {
    const [errorEntryList, setErrorEntryList] = React.useState<string[]>([])
    const dispatch = useAppDispatch()
    const persistField = (newField: IFormField, ) => {
        dispatch(setFormField(newField))
    }


    return (
        <Grid2 container spacing={2} aria-label="Form Fields">
            {props.curForm?.form_fields?.map((curField) => (
                <Grid2 size={12} key={curField.field_id}>
                    <FlexibleTypeField field={curField} persistField={persistField} errorEntryList={errorEntryList} setErrorEntryList={setErrorEntryList}/>
                </Grid2>
            ))}
        </Grid2>
    )
}