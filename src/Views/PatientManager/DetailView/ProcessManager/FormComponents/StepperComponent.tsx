/**
 * StepperComponent renders the header of the form, including a stepper and navigation buttons.
 * It allows navigation between different forms within a process, displaying their status.
 *
 * @param curProcess The current process object, containing forms to be displayed in the stepper.
 * @param curForm The currently selected form object.
 * @param handleFormChange Callback function to handle form navigation by form ID.
 * @param isFormPersisted Indicates whether the current form's data has been persisted.
 * @param requireActive If true, only active forms are shown in the stepper.
 *
 * @returns A React component displaying a stepper for form navigation.
 */
/**
 * StepElements renders an individual step button within the stepper.
 * It displays an icon indicating the form's status (persisted, current, or inactive),
 * and allows navigation to the corresponding form.
 *
 * @param element The form object represented by this step.
 * @param handleFormChange Callback function to handle navigation to this form.
 * @param isFormPersisted Indicates whether the current form's data has been persisted.
 * @param curForm The currently selected form object.
 *
 * @returns A React component representing a step button with status icon.
 */
// the stepper component is the header of the form
// it contains the stepper and the buttons

import { CheckCircle, Circle, ErrorOutlineOutlined } from "@mui/icons-material"
import { Box, StepButton, Stepper } from "@mui/material"
import React from "react"
import { IForm, IProcess } from "../../../../../Redux/Entities/ProcessManagerEntities"
import { slotPropsChoices, sxBuilder } from "../../../../../Redux/Styling/SlotProps"

// it is used to navigate between the forms
interface StepperComponentProps {
    curProcess: IProcess | null
    curForm: IForm | null
    handleFormChange: (formId: string) => void
    isFormPersisted: boolean
    requireActive: boolean
    disableNavigation: boolean
}


export default function StepperComponent(props: StepperComponentProps) {

    return (
        <Box>
            <Stepper
                nonLinear
                activeStep={props.curForm?.form_position}
                alternativeLabel
                sx={sxBuilder([slotPropsChoices.getHiddenOverflow()])}
                
            >

                {props.curProcess?.forms?.map((element) => (

                    props.requireActive && !element.active ? null :
                        <StepElements
                            key={element.form_id}
                            element={element}
                            handleFormChange={props.handleFormChange}
                            isFormPersisted={props.isFormPersisted}
                            curForm={props.curForm}
                            disableNavigation={props.disableNavigation}
                        />
                ))}
            </Stepper>
        </Box>
    )
}





/**
 * StepperComponent
 * 
 * This component renders a stepper navigation for forms within a process. It displays the status of each form (persisted, current, or inactive) using icons and allows users to navigate between forms by clicking on the step buttons.
 * 
 * @param props - The properties for the StepperComponent.
 * @param props.curProcess - The current process object containing form details.
 * @param props.curForm - The current form object being displayed.
 * @param props.handleFormChange - Callback function to handle form navigation by form ID.
 * @param props.isFormPersisted - Indicates whether the current form's data has been persisted.
 * @param props.requireActive - If true, only active forms are shown in the stepper.
 * @param props.disableNavigation - If true, navigation between forms is disabled.
 * 
 * @returns A React component that renders a stepper for form navigation with status icons.
 */

interface StepElementProps {
    element: IForm
    handleFormChange: (formId: string) => void
    isFormPersisted: boolean
    curForm: IForm | null
    disableNavigation: boolean
}

function StepElements(props: StepElementProps) {
    const { element, handleFormChange, isFormPersisted, curForm, disableNavigation} = props
    const [stepIcon, setStepIcon] = React.useState<React.ReactNode>(null)
    

    React.useEffect(() => {
        if (curForm && curForm.form_id === element.form_id) {
            if (isFormPersisted) {
                setStepIcon(<CheckCircle color='success'/>)
            } else {
                setStepIcon(<ErrorOutlineOutlined color='primary'/>)
            }
        } else {
            setStepIcon(<Circle color='action'/>)
        }

    }, [props.isFormPersisted, curForm])

    
    
    return (
        <StepButton
            data-seleniumtestid="seleniumId-process-form-step"
            data-form-id={element.form_id}
            icon={stepIcon}
            onClick={() => handleFormChange(element.form_id)}
            disabled={disableNavigation}
        >
            {element.form_label}
        </StepButton>
    )
}
