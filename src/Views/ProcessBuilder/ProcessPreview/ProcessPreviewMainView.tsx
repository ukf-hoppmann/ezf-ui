/**
 * Renders a preview of a process form, including a stepper for navigating between forms
 * and the form fields for the currently selected form. Allows updating and persisting field values.
 *
 * @component
 * @param {IProcessPreviewProps} props - The props for the ProcessPreview component.
 * @param {IProcess} props.processTemplate - The process template containing forms and metadata.
 * @param {IForm} props.curForm - The currently selected form to preview and edit.
 * @param {(form: IForm) => void} props.changeForm - Callback to update the currently selected form.
 *
 * @returns {JSX.Element} The rendered process preview component.
 */


import { DndContext, DragEndEvent, MouseSensor, useDroppable, useSensor, useSensors } from "@dnd-kit/core";
import { arrayMove, SortableContext, verticalListSortingStrategy } from "@dnd-kit/sortable";
import { Box, Divider, Stack, TextField } from "@mui/material";
import { IForm, IFormField, IProcess } from "../../../Redux/Entities/ProcessManagerEntities";
import { UpdateFieldValueProps } from "../../PatientManager/DetailView/ProcessManager/FieldComponents/FlexibleTypeFields";
import PreviewFormFields from "./PreviewFormFields";
import PreviewStepperComponent from "./PreviewStepper";


interface IProcessPreviewProps {
    processTemplate: IProcess;
    setProcess: (process: IProcess) => void
    curForm: IForm
    updateForm: (args: {updatedForm: IForm, switchToNewForm: boolean, removeForm: boolean}) => void
    removeField: (fieldToRemove: IFormField) =>void
    moveFieldToForm: (newFormId: string, origFormId: string, curField: IFormField) => void
}

export default function ProcessPreview(props: IProcessPreviewProps) {
    const { processTemplate, curForm, updateForm, setProcess, removeField, moveFieldToForm } = props;

    
    function handleFormChange(formId: string) {
        const newForm = processTemplate.forms?.find(form => form.form_id === formId);
        updateForm({updatedForm: newForm || {} as IForm, switchToNewForm: true, removeForm: false});
    }

    
    return (
        <Stack spacing={2} minHeight={'500px'}>

            <TextField
                label="Process name"
                onChange={(e) => {
                    const procTempCopy: IProcess = { ...processTemplate, process_name: e.target.value }
                    setProcess(procTempCopy)
                }}
                variant="standard"
                value={processTemplate.process_name}
            />
            
            <PreviewStepperComponent
                setProcess={setProcess}
                curForm={curForm}
                processTemplate={processTemplate}
                handleFormChange={handleFormChange}
                isFormPersisted={true} // Assuming the form is always persisted in this context
            />
            
            <Divider />
            
            <Fields
                processTemplate={processTemplate}
                curForm={curForm} 
                updateForm={updateForm}
                removeField={removeField}
                moveFieldToForm={moveFieldToForm}
            />
        </Stack>
    );
}









interface FieldProps {
    processTemplate: IProcess
    curForm: IForm
    moveFieldToForm: (newFormId: string, origFormId: string, curField: IFormField) => void
    updateForm: (args: {updatedForm: IForm, switchToNewForm: boolean, removeForm: boolean}) => void
    removeField: (fieldToRemove: IFormField) => void
}

function Fields (props: FieldProps) {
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