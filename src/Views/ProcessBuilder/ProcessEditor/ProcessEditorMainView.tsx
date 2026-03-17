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


import { Divider, Stack, TextField } from "@mui/material";
import { IProcess } from "../../../Redux/Entities/ProcessManagerEntities";
import { useProcessTemplateContext } from "../ProcessBuilderContext";
import PreviewStepperComponent from "./ProcessEditorStepper";
import { SingleFormeditor } from "./SingleFormEditor";


export default function ProcessEditor() {
    const {processTemplate, setProcessTemplate} = useProcessTemplateContext()

    return (
        <Stack spacing={2} minHeight={'500px'}>

            <TextField
                label="Process name"
                onChange={(e) => {
                    const procTempCopy: IProcess = { ...processTemplate, process_name: e.target.value }
                    setProcessTemplate(procTempCopy)
                }}
                variant="standard"
                value={processTemplate.process_name}
            />
            
            <PreviewStepperComponent />
            
            <Divider />
            
            <SingleFormeditor />
        </Stack>
    );
}








