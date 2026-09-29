import { DndContext, DragEndEvent, useDroppable, useSensor, useSensors } from "@dnd-kit/core"
import { arrayMove, SortableContext, verticalListSortingStrategy } from "@dnd-kit/sortable"
import { Box } from "@mui/material"
import { IFormField } from "../../../Redux/Entities/ProcessManagerEntities"
import { UpdateFieldValueProps } from "../../PatientManager/DetailView/ProcessManager/FieldComponents/FlexibleTypeFields"
import { useProcessBuilderContext } from "../ProcessBuilderContext/ProcessBuilderContext"
import { DynamicMouseSensor } from "../ProcessBuilderMainView"
import { PreviewFormFields } from "./EditorFormFields/ProcessEditorFormFields"


export function SingleFormEditor() {

    const {curFormTemplate, persistForm} = useProcessBuilderContext()


    const {setNodeRef} = useDroppable({
        id: "FormDropZone_" + curFormTemplate?.form_id
    })


    const updateFieldValue = (props: UpdateFieldValueProps) => {
        const { field, newValue, persistField } = props;
        const updatedField = { ...field, field_value: newValue };
        persistField(updatedField, true);
    }


    // upon releasing the draggable element 
    // resort the elements
    const onDragEnd = (event: DragEndEvent) => {
        const { active, over } = event;
        
        if (!curFormTemplate) return;
        const activeId = active.id.toString().replace("RearrangeFormFields_", "")
        const overId = over?.id.toString().replace("RearrangeFormFields_", "")
        

        if (!over || active.id === over.id) return;
        const oldIndex = curFormTemplate.form_fields?.findIndex(f => f.field_id === activeId) ?? -1;
        const newIndex = curFormTemplate.form_fields?.findIndex(f => f.field_id === overId) ?? -1;

        if (oldIndex < 0 || newIndex < 0) return;
        const newFields = arrayMove(curFormTemplate.form_fields!, oldIndex, newIndex)
        .map((field, index) => ({
            ...field,
            field_order: field.active === false ? -1 : index
        }));
        const curFormCopy = { ...curFormTemplate, form_fields: newFields }
        
        persistForm({updatedForm: curFormCopy, setAsCurrentForm: true})
    }


    // causes a delay of selecting for a movent delay is controlled by custom DynamicMouseSensor
    const sensors = useSensors(useSensor(DynamicMouseSensor))

    return (
        <DndContext onDragEnd={onDragEnd} sensors={sensors}>
            <SortableContext 
                items={curFormTemplate?.form_fields?.map((field: IFormField) => "RearrangeFormFields_" + field.field_id) || []} 
                strategy={verticalListSortingStrategy}
            >
                <Box
                    sx={{minHeight: '400px'}} 
                    ref={setNodeRef}
                >
                    <PreviewFormFields
                        updateFieldValue={updateFieldValue} 
                    />
                </Box>
            </SortableContext>
        </DndContext>
    );
}