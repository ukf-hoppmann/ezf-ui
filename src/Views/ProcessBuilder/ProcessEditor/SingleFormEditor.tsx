import { DndContext, DragEndEvent, MouseSensor, useDroppable, useSensor, useSensors } from "@dnd-kit/core"
import { arrayMove, SortableContext, verticalListSortingStrategy } from "@dnd-kit/sortable"
import { Box } from "@mui/material"
import { UpdateFieldValueProps } from "../../PatientManager/DetailView/ProcessManager/FieldComponents/FormRecursionField"
import { PreviewFormFields } from "./EditorFormFields/ProcessEditorFormFields"
import { useFormTemplateContext } from "../ProcessBuilderContext"
import { IFormField } from "../../../Redux/Entities/ProcessManagerEntities"


export function SingleFormeditor() {

    const {curFormTemplate, persistForm} = useFormTemplateContext()


    const {setNodeRef} = useDroppable({
        id: 'newFieldDropZone',
    })


    const updateFieldValue = (props: UpdateFieldValueProps) => {
        const { field, newValue, persistField } = props;
        const updatedField = { ...field, field_value: newValue };
        persistField(updatedField);
    }


    // upon releasing the draggable element 
    // resort the elements
    const onDragEnd = (event: DragEndEvent) => {
        const { active, over } = event;



        if (!over || active.id === over.id) return;
        const oldIndex = curFormTemplate.form_fields?.findIndex(f => f.field_id === active.id) ?? -1;
        const newIndex = curFormTemplate.form_fields?.findIndex(f => f.field_id === over.id) ?? -1;

        if (oldIndex < 0 || newIndex < 0) return;
        const newFields = arrayMove(curFormTemplate.form_fields!, oldIndex, newIndex);
        const curFormCopy = { ...curFormTemplate, form_fields: newFields }

        persistForm(curFormCopy)
    }


    // causes a delay of selecting for a movent
    const mouseSensor = useSensor(MouseSensor, {
        activationConstraint: {
            delay: 250,
            tolerance: 5
        }
    })
    const sensors = useSensors(mouseSensor)
    


    return (
        <DndContext onDragEnd={onDragEnd} sensors={sensors}>
            <SortableContext 
                items={curFormTemplate.form_fields?.map((field: IFormField) => field.field_id) || []} 
                strategy={verticalListSortingStrategy}
            >
                <Box ref={setNodeRef} 
                    minHeight={'400px'} 
                >
                    <PreviewFormFields
                        updateFieldValue={updateFieldValue} 
                    />
                </Box>
            </SortableContext>
        </DndContext>
    );
}