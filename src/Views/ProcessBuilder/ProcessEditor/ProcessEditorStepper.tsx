


// the stepper component is the header of the form
// it contains the stepper and the buttons

import { useDroppable } from "@dnd-kit/core"
import { SortableContext, useSortable, verticalListSortingStrategy } from "@dnd-kit/sortable"
import { CSS } from "@dnd-kit/utilities"
import { CheckCircle, Circle, ErrorOutlineOutlined } from "@mui/icons-material"
import { Box, StepButton, Stepper, TextField } from "@mui/material"
import { useTranslation } from "react-i18next"
import { IForm, IProcess } from "../../../Redux/Entities/ProcessManagerEntities"
import { slotPropsChoices, sxBuilder } from "../../../Redux/Styling/SlotProps"
import { useProcessBuilderContext } from "../ProcessBuilderContext/ProcessBuilderContext"


export function ProcessEditorStepperComponent() {

    const {processTemplate, curFormTemplate} = useProcessBuilderContext()

    const {setNodeRef} = useDroppable({
        id: 'PreviewStepperDropZone',
    })

    return (
            // <DndContext onDragEnd={onDragEnd} sensors={sensors}>
                <Box ref={setNodeRef} sx={{minHeight: '90px'}}>
                    <Stepper
                        nonLinear
                        activeStep={curFormTemplate?.form_position}
                        alternativeLabel
                        sx={sxBuilder([slotPropsChoices.getHiddenOverflow()])}
                    >
                        <SortableContext
                            items={processTemplate?.forms.map(form => "RearrangeForms" + "_" + form.form_id) || []}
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
            // </DndContext>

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
    // const [stepIcon, setStepIcon] = React.useState<React.ReactNode>(null)
    const {curFormTemplate, changeRootForm, persistForm} = useProcessBuilderContext()
    const { t } = useTranslation();

    const {attributes, listeners, setNodeRef: setSortableNodeRef, transform, transition} = useSortable({
        id: "RearrangeForms_" + element.form_id,
        data: curFormTemplate || undefined
    })
    
    const {setNodeRef: setDroppableNodeRef} = useDroppable({
        id: 'FormDropZone' + element?.form_id,
    })

    const setCombinedRef = (node: HTMLElement | null) => {
        setSortableNodeRef(node);
        setDroppableNodeRef(node);
    };
    
    // choose correct icon
    const stepIcon =
        curFormTemplate?.form_id === element.form_id
            ? isFormPersisted
                ? <CheckCircle color="success" />
                : <ErrorOutlineOutlined color="primary" />
            : <Circle color="action" />;

    
    return (
        <Box sx={{alignItems: 'center', display: 'flex', width: '100%'}}
            ref={setCombinedRef} style={{transform: CSS.Translate.toString(transform), transition}} {...attributes} {...listeners}
        >
            <StepButton
                icon={stepIcon}
                onClick={() => {
                    const newForm = processTemplate?.forms.find(f => f.form_id === element.form_id)
                    if (newForm) {
                        changeRootForm(newForm)
                    }
                }}
                sx={sxBuilder([slotPropsChoices.disableOutline])}
            >
                <TextField 
                    size="small"
                    variant="standard"
                    value={element.form_label ?? ''}
                    label={t("builder.editorLabelFields.form.label")}
                    onChange={(e) => {
                        const updatedForm = { ...element, form_label: e.target.value }
                        persistForm({updatedForm, setAsCurrentForm: true})
                    }}
                />
            </StepButton>
        </Box>
    )
}

