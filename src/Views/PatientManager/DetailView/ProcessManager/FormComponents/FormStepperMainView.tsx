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
import { setCurForm } from '../../../../../Redux/Api/PatientManager/PatientManagerSlice';
import { IConfirmationModalInfo } from '../../../../../Redux/Entities/ModalEntities';
import { IForm } from '../../../../../Redux/Entities/ProcessManagerEntities';
import { confirmationModalThunk } from '../../../../../Redux/LoggingAndUserinteractions/ModalThunk';
import { RootState, useAppDispatch } from '../../../../../Redux/ReduxStore';
import { BaseOutlet, useBaseOutlet } from '../../../../Basics/BasicElements/CustomOultetProvider/MultiOutletProvider';
import { fetchFormBuilder, IFetchFormBuilder } from '../../../../Basics/FunctionalElements/TemplateLoader';
import { RecursiveFormView } from '../FieldComponents/FormRecursionField';
import FormComponent from './FormComponent';
import StepperButtons from './StepperButtons';
import StepperComponent from './StepperComponent';




// This main view is neccessary for adding required states for recursive forms
// it also contains the logic for handling the recursive form list and the api for adding and removing forms from the list
export type RecursiveFormApi = {
        addForm: (form: IForm) => void
        removeForm: (formId: string) => void
        removeLastForm: () => void
        removeFormsFromIndex: (index: number) => void
        getCurrentForm: () => IForm | null
        clearAllForms: () => void
    }

export function FormStepperMainView() {
    ////////////////////////////////////////////
    //////// Recursive form field logic ////////
    ////////////////////////////////////////////

    // definitions needed for recursion in form fields
    const [recusiveFormList, setRecursiveFormList] = React.useState<IForm[]>([])
    const addForm = (form: IForm) => {
        setRecursiveFormList((prev) => [...prev, form])
    }
    const removeForm = (formId: string) => {
        setRecursiveFormList((prev) => prev.filter((form) => form.form_id !== formId))
    }
    const removeLastForm = () => {
        setRecursiveFormList((prev) => prev.slice(0, -1))
    }
    const removeFormsFromIndex = (index: number) => {
        setRecursiveFormList((prev) => prev.slice(0, index))
    }
    const clearAllForms = () => {
        setRecursiveFormList([])
    }

    const getCurrentForm = (): IForm | null => {
        if (recusiveFormList.length > 0) {
            return recusiveFormList[recusiveFormList.length -1]
        } else {
            return null
        }
    }

    const recursiveFormApi: RecursiveFormApi = {
        addForm,
        removeForm,
        removeLastForm,
        removeFormsFromIndex,
        getCurrentForm,
        clearAllForms
    }


    const {setBaseContent, clearBaseContent} = useBaseOutlet()

    // If the recursion list has changes check:
    // - list > 0: set content
    // - list = 0: clear content
    React.useEffect(() => {
        if (recusiveFormList.length > 0) {
            setBaseContent(
                <RecursiveFormView 
                    recursionFormsList={recusiveFormList} 
                    recursiveFormApi={recursiveFormApi} 
                    />
            )
        } else {
            clearBaseContent()
        }
    }, [recusiveFormList])


    return (
        <FormStepper 
            recursiveFormApi={recursiveFormApi}
            disableNavigation={recusiveFormList.length > 0} // disable navigation in stepper if a recursive form is open
        />
    )
}






interface FomrStepperProps {
    recursiveFormApi: RecursiveFormApi
    disableNavigation: boolean
}

function FormStepper(props: FomrStepperProps) {

    const {recursiveFormApi, disableNavigation} = props

    const dispatch = useAppDispatch()

    const curPatient = useSelector((state: RootState) => state.patientManager.curPatient)
    const curProcess = useSelector((state: RootState) => state.patientManager.curProcess)
    const isNewProcess = useSelector((state: RootState) => state.patientManager.isNewProcess)
    const curForm = useSelector((state: RootState) => state.patientManager.curForm)
    const isFormPersisted = useSelector((state: RootState) => state.patientManager.isFormPersisted)

    

    
    // if the process changes, set first formId
    // check if a last used form ("current_step") is saved 
    // check if the saved form is active, 
    // if yes set it as current form, 
    // if not set the first active form as current form
    React.useEffect(() => {
        const isCurrentStepActive = curProcess?.forms.find((form: IForm) => form.form_position === curProcess.current_step -1)?.active === true

        if (curProcess?.forms && curProcess?.current_step && isCurrentStepActive){
            handleFormChange(curProcess.forms[curProcess.current_step -1].form_id)
        } else {
            const firstActiveForm = curProcess?.forms.find((form: IForm) => form.active === true)
            if (firstActiveForm) handleFormChange(firstActiveForm.form_id)
        }
    }, [curProcess])





    // this function is called when the user clicks on a step in the stepper or the next/back buttons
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
            if (result.buttonSelection === false) return
        }

        let formUrlParams: IFetchFormBuilder | undefined
        if (isNewProcess && curProcess){
            formUrlParams = {
                fid: newFormId,
                pid: curProcess.process_id,
                template: true,
                includeInactives: false
            }
        } else if (curProcess?.process_value_id) {
            formUrlParams = {
                fid: newFormId,
                pid: curProcess.process_value_id,
                template: false,
                includeInactives: false
            }
        }

        if (formUrlParams) {
            fetchFormBuilder(formUrlParams, dispatch).then( result => {
                    if (result) dispatch(setCurForm(result))
            })

        }
    }


    return (
            <Stack spacing={2}>
                <StepperComponent
                    curForm={curForm}
                    curProcess={curProcess}
                    handleFormChange={handleFormChange}
                    isFormPersisted={isFormPersisted}
                    requireActive={true}
                    disableNavigation={disableNavigation}
                />

                <BaseOutlet
                    fallback={
                        <>
                            <FormComponent curForm={curForm} recursiveFormApi={recursiveFormApi}/>
    
                            <StepperButtons
                                isNewProcess={isNewProcess}
                                handleFormChange={handleFormChange}
                                curPatient={curPatient}
                                curProcess={curProcess}
                                curForm={curForm}
                            />        
                        </>
                    }
                />
                {/* <FormComponent curForm={curForm} recursiveFormApi={recursiveFormApi}/>
    
                <StepperButtons
                    isNewProcess={isNewProcess}
                    handleFormChange={handleFormChange}
                    curPatient={curPatient}
                    curProcess={curProcess}
                    curForm={curForm}
                /> */}

            </Stack>
    );
}