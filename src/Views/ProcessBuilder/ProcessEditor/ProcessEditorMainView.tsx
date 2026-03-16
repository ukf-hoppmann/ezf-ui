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
import { IForm, IFormField, IProcess } from "../../../Redux/Entities/ProcessManagerEntities";
import PreviewStepperComponent from "./ProcessEditorStepper";
import { SingleFormeditor } from "./SingleFormEditor";


interface IProcessEditorProps {
    processTemplate: IProcess;
    setProcess: (process: IProcess) => void
    curForm: IForm
    updateForm: (args: {updatedForm: IForm, switchToNewForm: boolean, removeForm: boolean}) => void
    removeField: (fieldToRemove: IFormField) =>void
    moveFieldToForm: (newFormId: string, origFormId: string, curField: IFormField) => void
}

export default function ProcessEditor(props: IProcessEditorProps) {
    const { processTemplate, curForm, updateForm, setProcess, removeField, moveFieldToForm } = props;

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
                updateForm={updateForm}
                isFormPersisted={true} // Assuming the form is always persisted in this context
            />
            
            <Divider />
            
            <SingleFormeditor
                processTemplate={processTemplate}
                curForm={curForm} 
                updateForm={updateForm}
                removeField={removeField}
                moveFieldToForm={moveFieldToForm}
            />
        </Stack>
    );
}








