


// the stepper component is the header of the form
// it contains the stepper and the buttons

import { DndContext, DragEndEvent, MouseSensor, useDroppable, useSensor, useSensors } from "@dnd-kit/core"
import { arrayMove, SortableContext, useSortable, verticalListSortingStrategy } from "@dnd-kit/sortable"
import { CSS } from "@dnd-kit/utilities"
import { CheckCircle, Circle, ErrorOutline } from "@mui/icons-material"
import { Box, StepButton, Stepper } from "@mui/material"
import React from "react"
import { IForm, IProcess } from "../../../Redux/Entities/ProcessManagerEntities"
import { slotPropsChoices, sxBuilder } from "../../../Redux/Styling/SlotProps"

// it is used to navigate between the forms
interface IPreviewStepperComponentProps {
    processTemplate: IProcess | null
    curForm: IForm | null
    handleFormChange: (formId: string) => void
    isFormPersisted: boolean
    setProcess: (process: IProcess) => void
}


export default function PreviewStepperComponent(props: IPreviewStepperComponentProps) {
    const {curForm, processTemplate, isFormPersisted, setProcess, handleFormChange} = props

    
    // Prepare Drag And Drop via DnD-kit
    const onDragEnd = (event: DragEndEvent) => {
        const {active, over} = event

        console.log("Drag End Event:", event);
        

        if (!!!over || active.id === over.id || !!!processTemplate) return

        const oldIndex = processTemplate?.forms?.findIndex(f => f.form_id === active.id) ?? -1
        const newIndex = processTemplate?.forms?.findIndex(f => f.form_id === over.id) ?? -1
        if (oldIndex < 0 || newIndex < 0) return
        const newForms = arrayMove(processTemplate?.forms!, oldIndex, newIndex)

        setProcess({...processTemplate, forms: newForms })        
    }


    const {setNodeRef} = useDroppable({
        id: 'PreviewStepperDropZone',
    })

    // set an delay on the drag. This way you can click the switch between from or click and drag
    const mouseSensor = useSensor(MouseSensor, {
        activationConstraint: {
            delay: 250,
            tolerance: 5
        }
    })
    const sensors = useSensors(mouseSensor)


    return (
        <DndContext onDragEnd={onDragEnd} sensors={sensors}>
            <Box ref={setNodeRef}>
                <Stepper
                    nonLinear
                    activeStep={curForm?.form_position}
                    alternativeLabel
                    sx={sxBuilder([slotPropsChoices.getHiddenOverflow()])}
                >
                    <SortableContext
                        items={processTemplate?.forms.map(form => form.form_id) || []}
                        strategy={verticalListSortingStrategy}
                    >
                        {processTemplate?.forms?.map((form) => (
                                (form.active || form.active === null) ? <StepElements
                                    key={form.form_id}
                                    element={form}
                                    handleFormChange={handleFormChange}
                                    isFormPersisted={isFormPersisted}
                                    curForm={curForm}
                                /> : null
                        ))}

                    </SortableContext>
                </Stepper>
            </Box>
        </DndContext>
    )
}







// This is one stepper element
// it can be sorted via useSortabel
// it also holds as dropable for moving fields between forms

export interface StepElementProps {
    element: IForm
    handleFormChange: (formId: string) => void
    isFormPersisted: boolean
    curForm: IForm | null
}
export function StepElements(props: StepElementProps) {
    const { element, handleFormChange, isFormPersisted, curForm} = props
    // const curForm = useSelector((state: RootState) => state.patientManager.curForm)
    const [stepIcon, setStepIcon] = React.useState<React.ReactNode>(null)

    const {attributes, listeners, setNodeRef: setSortableNodeRef, transform, transition} = useSortable({
        id: element.form_id,
        data: curForm || undefined
    })
    
    const {setNodeRef: setDroppableNodeRef} = useDroppable({
        id: 'FormDropZone' + element?.form_id,
    })

    const setCombinedRef = (node: HTMLElement | null) => {
        setSortableNodeRef(node);
        setDroppableNodeRef(node);
    };
    

    // console.log("StepElements props:", props);
    // console.log("Current Form:", curForm);
    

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
        <Box alignItems='center' display={"flex"} width={'100%'}
            ref={setCombinedRef} style={{transform: CSS.Translate.toString(transform), transition}} {...attributes} {...listeners}
        >
            <StepButton
                icon={stepIcon}
                onClick={() => handleFormChange(element.form_id)}
                sx={sxBuilder([slotPropsChoices.disableOutline])}
            >
                {element.form_label}
            </StepButton>
        </Box>
    )
}

