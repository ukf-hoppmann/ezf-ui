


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
import { useProcessBuilderContext } from "../ProcessBuilderContext"
import { replaceFormById } from "../ProcessBuilderUtils"


export default function ProcessEditorStepperComponent() {

    const {processTemplate, setProcessTemplate, curFormTemplate} = useProcessBuilderContext()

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
        
        setProcessTemplate({...processTemplate, forms: newForms })        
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
                    activeStep={curFormTemplate?.form_position}
                    alternativeLabel
                    sx={sxBuilder([slotPropsChoices.getHiddenOverflow()])}
                >
                    <SortableContext
                        items={processTemplate?.forms.map(form => form.form_id) || []}
                        strategy={verticalListSortingStrategy}
                    >
                        {processTemplate?.forms?.map((form: IForm) => (
                                (form.active || form.active === null) 
                                ? <StepElements
                                    key={form.form_id}
                                    element={form}
                                    processTemplate={processTemplate}
                                    isFormPersisted={true}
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
    isFormPersisted: boolean
}
export function StepElements({
    element,
    processTemplate,
    isFormPersisted,
}: StepElementProps) {
    const [stepIcon, setStepIcon] = React.useState<React.ReactNode>(null)
    const {curFormTemplate, changeForm, updateFormInTemplate} = useProcessBuilderContext()

    const {attributes, listeners, setNodeRef: setSortableNodeRef, transform, transition} = useSortable({
        id: element.form_id,
        data: curFormTemplate || undefined
    })
    
    const {setNodeRef: setDroppableNodeRef} = useDroppable({
        id: 'FormDropZone' + element?.form_id,
    })

    const setCombinedRef = (node: HTMLElement | null) => {
        setSortableNodeRef(node);
        setDroppableNodeRef(node);
    };
    

    React.useEffect(() => {
        if (curFormTemplate && curFormTemplate.form_id === element.form_id) {
            if (isFormPersisted) {
                setStepIcon(<CheckCircle color='success'/>)
            } else {
                setStepIcon(<ErrorOutline color='primary'/>)
            }
        } else {
            setStepIcon(<Circle color='action'/>)
        }

    }, [isFormPersisted, curFormTemplate])

    
    
    return (
        <Box alignItems='center' display={"flex"} width={'100%'}
            ref={setCombinedRef} style={{transform: CSS.Translate.toString(transform), transition}} {...attributes} {...listeners}
        >
            <StepButton
                icon={stepIcon}
                onClick={() => {
                    const newForm = processTemplate?.forms.find(f => f.form_id === element.form_id)
                    if (newForm) {
                        changeForm(newForm)
                        // updateForm({updatedForm: newForm, switchToNewForm: true, removeForm: false})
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
                        updateFormInTemplate(updatedForm);
                        
                        // setCurFormTemplate(updatedForm)
                        // persistCurrentForm()
                    }}
                />
            </StepButton>
        </Box>
    )
}

