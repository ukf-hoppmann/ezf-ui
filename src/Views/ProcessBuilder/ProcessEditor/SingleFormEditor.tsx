import { DndContext, DragEndEvent, MouseSensor, useDroppable, useSensor, useSensors } from "@dnd-kit/core"
import { arrayMove, SortableContext, verticalListSortingStrategy } from "@dnd-kit/sortable"
import { IForm, IFormField, IProcess } from "../../../Redux/Entities/ProcessManagerEntities"
import { UpdateFieldValueProps } from "../../PatientManager/DetailView/ProcessManager/FieldComponents/FormRecursionField"
import { Box } from "@mui/material"
import { PreviewFormFields } from "./EditorFormFields/ProcessEditorFormFields"

interface FormFieldListEditorProps {
    processTemplate: IProcess
    curForm: IForm
    moveFieldToForm: (newFormId: string, origFormId: string, curField: IFormField) => void
    updateForm: (args: {updatedForm: IForm, switchToNewForm: boolean, removeForm: boolean}) => void
    removeField: (fieldToRemove: IFormField) => void
}

export function SingleFormeditor(props: FormFieldListEditorProps) {
    const { curForm, updateForm, processTemplate, removeField, moveFieldToForm} = props;

    const {setNodeRef} = useDroppable({
        id: 'newFieldDropZone',
    })



    const persistField =(newField: IFormField) => {
        const newForm = { ...curForm }
        newForm.form_fields = newForm.form_fields?.map(field => field.field_id === newField.field_id ? newField : field);
        updateForm({updatedForm: newForm, switchToNewForm: false, removeForm: false})
    }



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
        const oldIndex = curForm.form_fields?.findIndex(f => f.field_id === active.id) ?? -1;
        const newIndex = curForm.form_fields?.findIndex(f => f.field_id === over.id) ?? -1;

        if (oldIndex < 0 || newIndex < 0) return;
        const newFields = arrayMove(curForm.form_fields!, oldIndex, newIndex);
        const curFormCopy = { ...curForm, form_fields: newFields }

        updateForm({updatedForm: curFormCopy, switchToNewForm: false, removeForm: false})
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
                items={curForm.form_fields?.map(field => field.field_id) || []} 
                strategy={verticalListSortingStrategy}
            >
                <Box ref={setNodeRef} 
                    minHeight={'400px'} 
                >
                    <PreviewFormFields
                        processTemplate={processTemplate}
                        curForm={curForm}
                        persistField={persistField} 
                        updateFieldValue={updateFieldValue} 
                        removeField={removeField}
                        moveFieldToForm={moveFieldToForm}
                    />
                </Box>
            </SortableContext>
        </DndContext>
    );
}