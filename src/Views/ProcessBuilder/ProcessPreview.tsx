import { Box, Stack } from "@mui/material";
import { useState } from "react";
import { IForm, IProcess } from "../../Redux/Entities/ProcessManagerEntities";
import { FormFields, StepperComponent } from "../PatientManager/PatientDetail/ProcessManager/FormStepper";
import { useDroppable } from "@dnd-kit/core";


interface IProcessPreviewProps {
    processTemplate: IProcess;
}

    export default function ProcessPreview(props: IProcessPreviewProps) {
    const { processTemplate } = props;

    return (
        <Box>
            {/* <h1>Process Preview</h1> */}
            {/* <pre>{JSON.stringify(processTemplate, null, 2)}</pre> */}
            <FormPreviewer processTemplate={processTemplate} />
        </Box>
    );
}












interface FormPreviewerProps {
    processTemplate: IProcess;
}

function FormPreviewer(props: FormPreviewerProps) {
    const { processTemplate } = props;

    const [curForm, setCurForm] = useState<IForm> (processTemplate.forms?.[0] || {} as IForm);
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