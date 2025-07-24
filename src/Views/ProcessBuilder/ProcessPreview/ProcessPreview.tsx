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


import { useDroppable } from "@dnd-kit/core";
import { Box, Stack } from "@mui/material";
import { IForm, IFormField, IProcess } from "../../../Redux/Entities/ProcessManagerEntities";
import { UpdateFieldValueProps } from "../../PatientManager/PatientDetail/ProcessManager/FieldComponents/FlexibleTypeFields";
import FormFields from "../../PatientManager/PatientDetail/ProcessManager/FormComponents/FormFields";
import StepperComponent from "../../PatientManager/PatientDetail/ProcessManager/FormComponents/StepperComponents";


interface IProcessPreviewProps {
    processTemplate: IProcess;
    curForm: IForm
    changeForm: (form: IForm) => void;
}

    export default function ProcessPreview(props: IProcessPreviewProps) {
    const { processTemplate, curForm, changeForm } = props;

    return (
        <Box>
            {/* <h1>Process Preview</h1> */}
            {/* <pre>{JSON.stringify(processTemplate, null, 2)}</pre> */}
            <FormPreviewer processTemplate={processTemplate} curForm={curForm} changeForm={changeForm} />
        </Box>
    );
}






interface FormPreviewerProps {
    processTemplate: IProcess;
    curForm: IForm;
    changeForm: (form: IForm) => void;
}

function FormPreviewer(props: FormPreviewerProps) {
    const { processTemplate, curForm, changeForm } = props;

    // const [curForm, setCurForm] = useState<IForm> (processTemplate.forms?.[0] || {} as IForm);
    const {setNodeRef} = useDroppable({
        id: 'preview-droppable',
    })

    function handleFormChange(formId: string) {
        const newForm = processTemplate.forms?.find(form => form.form_id === formId);
        changeForm(newForm || {} as IForm);
    }

    
    const persistField =(newField: IFormField) => {
        const newForm = { ...curForm }
        newForm.form_fields = newForm.form_fields?.map(field => field.field_id === newField.field_id ? newField : field);
        changeForm(newForm);
    }


    const updateFieldValue = (props: UpdateFieldValueProps) => {
        const { field, newValue, persistField } = props;
        const updatedField = { ...field, field_label: newValue?.toString() || "", field_value: newValue };
        persistField(updatedField);
    }

    return (
        <div ref={setNodeRef}>
            {/* <Paper elevation={3} sx={{ padding: 2, minHeight: '500px'}}> */}
                <Stack spacing={2} minHeight={'500px'}>
                    <StepperComponent
                        curForm={curForm}
                        curProcess={processTemplate}
                        handleFormChange={handleFormChange}
                        isFormPersisted={true} // Assuming the form is always persisted in this context
                    />
                    <div>
                        <FormFields curForm={curForm} persistField={persistField} updateFieldValue={updateFieldValue} />
                    </div>
                </Stack>
            {/* </Paper> */}
        </div>
    );
}
