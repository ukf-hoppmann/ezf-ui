import { useDroppable } from "@dnd-kit/core";
import { Box, Grid2, Stack } from "@mui/material";
import { IForm, IFormField, IProcess } from "../../Redux/Entities/ProcessManagerEntities";
import FlexibleTypeField, { UpdateFieldValueProps } from "../PatientManager/PatientDetail/ProcessManager/FieldComponents/FlexibleTypeFields";
import StepperComponent from "../PatientManager/PatientDetail/ProcessManager/FormComponents/StepperComponents";


interface IProcessPreviewProps {
    processTemplate: IProcess;
    curForm: IForm
    changeForm: (form: IForm) => void;
}

    export default function ProcessPreview(props: IProcessPreviewProps) {
    const { processTemplate, curForm, changeForm } = props;

    console.log("Current Form:", curForm);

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
        console.log(formId);
        
        const newForm = processTemplate.forms?.find(form => form.form_id === formId);
        changeForm(newForm || {} as IForm);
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

                    <FormFields curForm={curForm} setCurForm={changeForm} />
                </Stack>
            {/* </Paper> */}
        </div>
    );
}








interface FormFieldsProps {
    curForm: IForm;
    setCurForm: (form: IForm) => void
}


function FormFields(props: FormFieldsProps) {
    
    const { curForm, setCurForm } = props;
    const persistField = (newField: IFormField ) => {
        const newForm = { ...curForm }
        newForm.form_fields = newForm.form_fields?.map(field => field.field_id === newField.field_id ? newField : field);
        setCurForm(newForm);
    }


    return (
        <Grid2 container spacing={2} aria-label="Form Fields">
            {props.curForm?.form_fields?.map((curField) => (
                <Grid2 size={12} key={curField.field_id}>
                    <FlexibleTypeField field={curField} persistField={persistField} updateFieldValue={updateFieldValue} />
                </Grid2>
            ))}
        </Grid2>
    )
}


function updateFieldValue(props: UpdateFieldValueProps) {
    const { field, newValue, persistField } = props;


    const updatedField = { ...field, field_label: newValue?.toString() || "", field_value: newValue };
    persistField(updatedField);
}