


// the stepper component is the header of the form
// it contains the stepper and the buttons

import { DndContext, DragEndEvent, MouseSensor, useDroppable, useSensor, useSensors } from "@dnd-kit/core"
import { arrayMove, SortableContext, useSortable, verticalListSortingStrategy } from "@dnd-kit/sortable"
import { CSS } from "@dnd-kit/utilities"
import { CheckCircle, Circle, ErrorOutline } from "@mui/icons-material"
import { Box, StepButton, Stepper, TextField } from "@mui/material"
import React from "react"
import { IForm, IProcess } from "../../../Redux/Entities/ProcessManagerEntities"
import { slotPropsChoices, sxBuilder } from "../../../Redux/Styling/SlotProps"

// it is used to navigate between the forms
interface IProcessEditorStepperComponentProps {
    processTemplate: IProcess | null
    curForm: IForm | null
    // handleFormChange: (formId: string) => void
    updateForm: (args: {updatedForm: IForm, switchToNewForm: boolean, removeForm: boolean}) => void
    isFormPersisted: boolean
    setProcess: (process: IProcess) => void
}


export default function ProcessEditorStepperComponent(props: IProcessEditorStepperComponentProps) {
    const {curForm, processTemplate, isFormPersisted, setProcess, updateForm} = props

    
    // Prepare Drag And Drop via DnD-kit
    // on drag end, check if there is a valid drop target, 
    // if yes: 
    //     - update the form order in forms list
    //     - update the form position in each form based on the new order
    const onDragEnd = (event: DragEndEvent) => {
        const {active, over} = event

        if (!!!over || active.id === over.id || !!!processTemplate) return

        const oldIndex = processTemplate?.forms?.findIndex(f => f.form_id === active.id) ?? -1
        const newIndex = processTemplate?.forms?.findIndex(f => f.form_id === over.id) ?? -1
        if (oldIndex < 0 || newIndex < 0) return
        let newForms = arrayMove(processTemplate?.forms!, oldIndex, newIndex)
        newForms = newForms.map((form, index) => ({...form, form_position: index}))
        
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
                                    updateForm={updateForm}
                                    processTemplate={processTemplate}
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
    // handleFormChange: (formId: string) => void
    processTemplate: IProcess | null
    updateForm: (args: {updatedForm: IForm, switchToNewForm: boolean, removeForm: boolean}) => void
    isFormPersisted: boolean
    curForm: IForm | null
}
export function StepElements({
    element,
    processTemplate,
    updateForm,
    isFormPersisted,
    curForm
}: StepElementProps) {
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
        <Box alignItems='center' display={"flex"} width={'100%'}
            ref={setCombinedRef} style={{transform: CSS.Translate.toString(transform), transition}} {...attributes} {...listeners}
        >
            <StepButton
                icon={stepIcon}
                onClick={() => {
                    const newForm = processTemplate?.forms.find(f => f.form_id === element.form_id)
                    if (newForm) {
                        updateForm({updatedForm: newForm, switchToNewForm: true, removeForm: false})
                    }
                }}
                sx={sxBuilder([slotPropsChoices.disableOutline])}
            >
                <TextField 
                    size="small"
                    variant="standard"
                    value={element.form_label ?? ''}
                    label="Form name"
                    onChange={(e) => {
                        const updatedForm = { ...element, form_label: e.target.value }
                        updateForm({updatedForm, switchToNewForm: false, removeForm: false})
                    }}
                />
            </StepButton>
        </Box>
    )
}

