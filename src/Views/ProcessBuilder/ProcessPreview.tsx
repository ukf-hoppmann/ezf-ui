import { useDroppable } from "@dnd-kit/core";
import { Box, Stack } from "@mui/material";
import { IForm, IProcess } from "../../Redux/Entities/ProcessManagerEntities";
import { FormFields, StepperComponent } from "../PatientManager/PatientDetail/ProcessManager/FormStepper";


interface IProcessPreviewProps {
    processTemplate: IProcess;
    curForm: IForm
    setCurForm: (form: IForm) => void;
}

    export default function ProcessPreview(props: IProcessPreviewProps) {
    const { processTemplate, curForm, setCurForm } = props;

    return (
        <Box>
            {/* <h1>Process Preview</h1> */}
            {/* <pre>{JSON.stringify(processTemplate, null, 2)}</pre> */}
            <FormPreviewer processTemplate={processTemplate} curForm={curForm} setCurForm={setCurForm} />
        </Box>
    );
}












interface FormPreviewerProps {
    processTemplate: IProcess;
    curForm: IForm;
    setCurForm: (form: IForm) => void;
}

function FormPreviewer(props: FormPreviewerProps) {
    const { processTemplate, curForm, setCurForm } = props;

    // const [curForm, setCurForm] = useState<IForm> (processTemplate.forms?.[0] || {} as IForm);
    const {setNodeRef} = useDroppable({
        id: 'preview-droppable',
    })

    function handleFormChange(formId: string) {
        console.log(formId);
        
        const newForm = processTemplate.forms?.find(form => form.form_id === formId);
        setCurForm(newForm || {} as IForm);
    }


    return (
        <div ref={setNodeRef}>
            <Stack spacing={2}>
                <h2>Process Preview</h2>
                <StepperComponent
                    curForm={curForm}
                    curProcess={processTemplate}
                    handleFormChange={handleFormChange}
                    isFormPersisted={true} // Assuming the form is always persisted in this context
                />

                <FormFields curForm={curForm} />

                {/* <StepperButtons
                    isNewProcess={isNewProcess}
                    handleFormChange={handleFormChange}
                    curPatient={curPatient}
                    curProcess={curProcess}
                    curForm={curForm}
                /> */}

            </Stack>
        </div>
    );
}