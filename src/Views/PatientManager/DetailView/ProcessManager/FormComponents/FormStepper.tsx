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
import { Stack } from '@mui/material';
import * as React from 'react';
import { useSelector } from 'react-redux';
import { IConfirmationModalInfo } from '../../../../../Redux/Entities/ModalEntities';
import { confirmationModalThunk } from '../../../../../Redux/LoggingAndUserinteractions/ModalThunk';
import { useLazyGetFormByIdQuery } from '../../../../../Redux/PatientManager/PatientManagerApi';
import { setCurForm } from '../../../../../Redux/PatientManager/PatientManagerSlice';
import { RootState, useAppDispatch } from '../../../../../Redux/ReduxStore';
import FormFields from './FormFields';
import StepperButtons from './StepperButtons';
import StepperComponent from './StepperComponents';

export default function FormStepper() {
    const dispatch = useAppDispatch()

    const curPatient = useSelector((state: RootState) => state.patientManager.curPatient)
    const curProcess = useSelector((state: RootState) => state.patientManager.curProcess)
    const isNewProcess = useSelector((state: RootState) => state.patientManager.isNewProcess)
    const curForm = useSelector((state: RootState) => state.patientManager.curForm)
    const isFormPersisted = useSelector((state: RootState) => state.patientManager.isFormPersisted)
    const [fetchForm, {data: fetchedFormData}] = useLazyGetFormByIdQuery()


    // if the process changes, set first formId
    React.useEffect(() => {
        if (curProcess?.forms && curProcess?.current_step){
            handleFormChange(curProcess.forms[curProcess.current_step -1].form_id)
        }
    }, [curProcess])


    const handleFormChange = async (newFormId: string) => {
        // if process is new fetch template else fetch by processValueId

        if (!isFormPersisted) {
            // if form is persisted, do not fetch new form
            const confirmationObject: IConfirmationModalInfo = {
                alertType: 'info',
                userMessage: 'You have unsaved changes. If you continue, your unsaved changes will be lost. Do you want to continue?',
                cancelButtonText: "Stay",
                confirmationButtonText: 'Continue'
            }

            const result = await dispatch(confirmationModalThunk(confirmationObject))

            // console.log(result);
            if (result.buttonSelection) {
                let urlParams = "fid=" + newFormId
                if (isNewProcess && curProcess){
                    urlParams += "&pid=" + curProcess.process_id
                    urlParams += "&template=" + true
                    fetchForm(urlParams)
                    // fetchForm({isTemplate: true, fetchId: curProcess.process_id, formId: newFormId})
                } else if (curProcess?.process_value_id) {
                    urlParams += "&pid=" + curProcess.process_value_id
                    urlParams += "&template=" + false
                    fetchForm(urlParams)
                    // fetchForm({isTemplate: false, fetchId: curProcess.process_value_id, formId: newFormId})
                }
            }
            
        } else {
            let urlParams = "fid=" + newFormId
            if (isNewProcess && curProcess){
                urlParams += "&pid=" + curProcess.process_id
                urlParams += "&template=" + true
                fetchForm(urlParams)
                // fetchForm({isTemplate: true, fetchId: curProcess.process_id, formId: newFormId})
            } else if (curProcess?.process_value_id) {
                urlParams += "&pid=" + curProcess.process_value_id
                urlParams += "&template=" + false
                fetchForm(urlParams)
                // fetchForm({isTemplate: false, fetchId: curProcess.process_value_id, formId: newFormId})
            }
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
                    isFormPersisted={isFormPersisted}
                />
    
                <FormFields
                 curForm={curForm} />
    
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










