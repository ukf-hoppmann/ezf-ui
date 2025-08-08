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
import { Box, Stack } from "@mui/material";
import { IForm, IFormField, IProcess } from "../../../Redux/Entities/ProcessManagerEntities";
import { UpdateFieldValueProps } from "../../PatientManager/PatientDetail/ProcessManager/FieldComponents/FlexibleTypeFields";
import PreviewFormFields from "./PreviewFields/PreviewFormFields";
import PreviewStepperComponent from "./PreviewFields/PreviewStepper";


interface IProcessPreviewProps {
    processTemplate: IProcess;
    setProcess: (process: IProcess) => void
    curForm: IForm
    updateForm: (form: IForm) => void;
    removeField: (fieldToRemove: IFormField) =>void
}

    export default function ProcessPreview(props: IProcessPreviewProps) {
    const { processTemplate, curForm, updateForm, setProcess, removeField } = props;

    
    function handleFormChange(formId: string) {
        const newForm = processTemplate.forms?.find(form => form.form_id === formId);
        updateForm(newForm || {} as IForm);
    }

    
    

    return (
        <Stack spacing={2} minHeight={'500px'}>
            <PreviewStepperComponent
                setProcess={setProcess}
                curForm={curForm}
                curProcess={processTemplate}
                handleFormChange={handleFormChange}
                isFormPersisted={true} // Assuming the form is always persisted in this context
            />
            <Fields
                curProcess={processTemplate}
                curForm={curForm} 
                updateForm={updateForm}
                removeField={removeField}
            />
        </Stack>
    );
}


interface FieldProps {
    curProcess: IProcess
    curForm: IForm
    updateForm: (newForm: IForm) => void;
    removeField: (fieldToRemove: IFormField) => void
}

function Fields (props: FieldProps) {
    const { curForm, updateForm, curProcess, removeField } = props;

    const {setNodeRef} = useDroppable({
        id: 'newFieldDropZone',
    })



    const persistField =(newField: IFormField) => {
        const newForm = { ...curForm }
        newForm.form_fields = newForm.form_fields?.map(field => field.field_id === newField.field_id ? newField : field);
        updateForm(newForm);
    }

    // const removeField = (removeField: IFormField) => {
    //     const newForm = { ...curForm }

    //     console.log("Removing field");

    //     if (removeField.active == null) {

    //     }
        

    //     newForm.form_fields = newForm.form_fields?.filter(field => field.field_id != removeField.field_id)
    //     updateForm(newForm)
    // }


    const updateFieldValue = (props: UpdateFieldValueProps) => {
        const { field, newValue, persistField } = props;
        const field_name = curProcess.process_name + "_" + curForm.form_name + "_" + newValue?.toString();
        const updatedField = { ...field, field_value: newValue, field_name: field_name };
        
        persistField(updatedField);
    }

    const onDragEnd = (event: DragEndEvent) => {
        const { active, over } = event;

        console.log(over);
        
        if (!over || active.id === over.id) return;
        const oldIndex = curForm.form_fields?.findIndex(f => f.field_id === active.id) ?? -1;
        const newIndex = curForm.form_fields?.findIndex(f => f.field_id === over.id) ?? -1;

        if (oldIndex < 0 || newIndex < 0) return;
        const newFields = arrayMove(curForm.form_fields!, oldIndex, newIndex);
        updateForm({ ...curForm, form_fields: newFields });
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
                        curForm={curForm}
                        persistField={persistField} 
                        updateFieldValue={updateFieldValue} 
                        removeField={removeField}
                    />
                </Box>
            </SortableContext>
        </DndContext>
    );
}