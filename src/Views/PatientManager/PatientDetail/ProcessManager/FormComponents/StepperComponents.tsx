


// the stepper component is the header of the form
// it contains the stepper and the buttons

import { Box, StepButton, Stepper } from "@mui/material"
import { IForm, IProcess } from "../../../../../Redux/Entities/ProcessManagerEntities"
import { slotPropsChoices, sxBuilder } from "../../../../../Redux/Styling/SlotProps"
import { useSelector } from "react-redux"
import { RootState } from "../../../../../Redux/ReduxStore"
import React from "react"
import { CheckCircle, Circle, ErrorOutline } from "@mui/icons-material"

// it is used to navigate between the forms
interface StepperComponentProps {
    curProcess: IProcess | null
    curForm: IForm | null
    handleFormChange: (formId: string) => void
    isFormPersisted: boolean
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
                    // <Step key={element.form_id}>
                        <StepElements
                            key={element.form_id}
                            element={element}
                            handleFormChange={props.handleFormChange}
                            isFormPersisted={props.isFormPersisted}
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
    isFormPersisted: boolean
}
function StepElements(props: StepElementProps) {
    const { element, handleFormChange } = props
    
    const curForm = useSelector((state: RootState) => state.patientManager.curForm)
    const [stepIcon, setStepIcon] = React.useState<React.ReactNode>(null)

    React.useEffect(() => {
        if (curForm && curForm.form_id === element.form_id) {
            if (props.isFormPersisted) {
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

