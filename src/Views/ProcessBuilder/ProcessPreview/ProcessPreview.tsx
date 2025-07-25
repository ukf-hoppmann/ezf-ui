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


import { DndContext, DragEndEvent, useDroppable } from "@dnd-kit/core";
import { Box, Stack } from "@mui/material";
import { IForm, IFormField, IProcess } from "../../../Redux/Entities/ProcessManagerEntities";
import { UpdateFieldValueProps } from "../../PatientManager/PatientDetail/ProcessManager/FieldComponents/FlexibleTypeFields";
import FormFields from "../../PatientManager/PatientDetail/ProcessManager/FormComponents/FormFields";
import StepperComponent from "../../PatientManager/PatientDetail/ProcessManager/FormComponents/StepperComponents";
import { arrayMove, SortableContext, verticalListSortingStrategy } from "@dnd-kit/sortable";
import ProcessPreviewFlexFields from "./PreviewFields/PreviewFlexFields";
import PreviewFormFields from "./PreviewFields/PreviewFormFields";


interface IProcessPreviewProps {
    processTemplate: IProcess;
    curForm: IForm
    changeForm: (form: IForm) => void;
}

    export default function ProcessPreview(props: IProcessPreviewProps) {
    const { processTemplate, curForm, changeForm } = props;

    
    function handleFormChange(formId: string) {
        const newForm = processTemplate.forms?.find(form => form.form_id === formId);
        changeForm(newForm || {} as IForm);
    }

    
    

    return (
        <Stack spacing={2} minHeight={'500px'}>
            <StepperComponent
                curForm={curForm}
                curProcess={processTemplate}
                handleFormChange={handleFormChange}
                isFormPersisted={true} // Assuming the form is always persisted in this context
            />
            <Fields
                curProcess={processTemplate}
                curForm={curForm} 
                changeForm={changeForm}
            />
        </Stack>
    );
}


interface FieldProps {
    curProcess: IProcess
    curForm: IForm
    changeForm: (newForm: IForm) => void;
}

function Fields (props: FieldProps) {
    const { curForm, changeForm, curProcess } = props;

    const {setNodeRef} = useDroppable({
        id: 'newFieldDropZone',
    })


    const persistField =(newField: IFormField) => {
        const newForm = { ...curForm }
        newForm.form_fields = newForm.form_fields?.map(field => field.field_id === newField.field_id ? newField : field);
        changeForm(newForm);
    }


    const updateFieldValue = (props: UpdateFieldValueProps) => {
        const { field, newValue, persistField } = props;
        const field_name = curProcess.process_name + "_" + curForm.form_name + "_" + newValue?.toString();
        const updatedField = { ...field, field_label: newValue?.toString() || "", field_value: newValue, field_name: field_name };
        
        persistField(updatedField);
    }

    const onDragEnd = (event: DragEndEvent) => {
        const { active, over } = event;

        if (!over || active.id === over.id) return;
        const oldIndex = curForm.form_fields?.findIndex(f => f.field_id === active.id) ?? -1;
        const newIndex = curForm.form_fields?.findIndex(f => f.field_id === over.id) ?? -1;

        if (oldIndex < 0 || newIndex < 0) return;
        const newFields = arrayMove(curForm.form_fields!, oldIndex, newIndex);
        changeForm({ ...curForm, form_fields: newFields });
    }

    return (
        <DndContext onDragEnd={onDragEnd}>
            <div ref={setNodeRef} style={{ border: '1px solid white' }}>
                    <SortableContext 
                        items={curForm.form_fields?.map(field => field.field_id) || []} 
                        strategy={verticalListSortingStrategy}
                        
                    >
                        <Box minHeight={'400px'}>
                            

                            <PreviewFormFields curForm={curForm} persistField={persistField} updateFieldValue={updateFieldValue} />
                        </Box>
                    </SortableContext>

                </div>
        </DndContext>
    );
}