


// the stepper component is the header of the form
// it contains the stepper and the buttons

import { CheckCircle, Circle, ErrorOutline } from "@mui/icons-material"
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
                    props.requireActive ?
                        element.active ?
                            <StepElements
                                key={element.form_id}
                                element={element}
                                handleFormChange={props.handleFormChange}
                                isFormPersisted={props.isFormPersisted}
                                curForm={props.curForm}
                            /> : null
                        :
                        <StepElements
                            key={element.form_id}
                            element={element}
                            handleFormChange={props.handleFormChange}
                            isFormPersisted={props.isFormPersisted}
                            curForm={props.curForm}
                        />
                ))}
            </Stepper>
        </Box>
    )
}





interface StepElementProps {
    element: IForm
    handleFormChange: (formId: string) => void
    isFormPersisted: boolean
    curForm: IForm | null
}
function StepElements(props: StepElementProps) {
    const { element, handleFormChange, isFormPersisted, curForm} = props
    const [stepIcon, setStepIcon] = React.useState<React.ReactNode>(null)
    
    console.log("StepElements props:", props);
    console.log("Current Form:", curForm);
    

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

    }, [props.isFormPersisted, curForm])

    
    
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

