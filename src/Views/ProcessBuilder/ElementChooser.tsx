import { Button, Stack } from "@mui/material";
import { createNewForm, createNewProcess, IProcess } from "../../Redux/Entities/ProcessManagerEntities";
import { useEffect } from "react";
import TemplateLoader from "./ElementChooser/TemplateLoader";


interface ElementChooserProps {
    curProcess: IProcess;
    setProcessTemplate: (template: IProcess) => void;
}



export default function ElementChooser(props: ElementChooserProps) {

    const { setProcessTemplate, curProcess } = props;

    useEffect(() => {
        // This effect runs when curProcess changes
        console.log("Current process updated:", curProcess);
        
    }, [curProcess]);

    return (

        <Stack spacing={2}>
            <TemplateLoader setProcessTemplate={setProcessTemplate}/>
            <ResetButton setProcessTemplate={setProcessTemplate} />
            <AddForm setProcessTemplate={setProcessTemplate} curProcess={curProcess} />
            <StringField setProcessTemplate={setProcessTemplate} curProcess={curProcess} />
            <DateField setProcessTemplate={setProcessTemplate} curProcess={curProcess} />
            <NumberField setProcessTemplate={setProcessTemplate} curProcess={curProcess} />
            <BooleanField setProcessTemplate={setProcessTemplate} curProcess={curProcess} />
            <SelectField setProcessTemplate={setProcessTemplate} curProcess={curProcess} />
        </Stack>

    );
}





interface ResetButtonProps {
    setProcessTemplate: (template: IProcess) => void;
}

function ResetButton(props: ResetButtonProps) {
    const { setProcessTemplate } = props;

    const handleReset = () => {
        const newProcessTemplate = createNewProcess(); // Create a new process template
        setProcessTemplate(newProcessTemplate);
    };

    return (
        <Button variant="outlined" onClick={handleReset}>
            Reset Process
        </Button>
    );
}





interface AddFormProps {
    setProcessTemplate: (template: IProcess) => void;
    curProcess: IProcess;
}

function AddForm(props: AddFormProps) {
    const { curProcess, setProcessTemplate } = props;

    const handleButtonClick = () => {
        let newFormTemplate = createNewForm();
        let curProcessCopy = { ...curProcess };
        newFormTemplate.form_position = curProcessCopy.forms?.length || 0; // Set position based on current number of forms
        console.log("Adding new form to process:", newFormTemplate);

        curProcessCopy.forms?.push(newFormTemplate);
        console.log("New form added to process:", curProcessCopy);
        setProcessTemplate(curProcessCopy);

    };

    return (
            <Button 
                variant="outlined"
                onClick={handleButtonClick}
            >Add Form</Button>
    );
}


interface IFormFieldProps { 
    setProcessTemplate: (template: IProcess) => void; 
    curProcess: IProcess;


}

function StringField(props: IFormFieldProps) {
    const { setProcessTemplate, curProcess } = props;




    return (
        <>
            <Button variant="outlined">Add String Field</Button>
        </>
    );
}

function DateField(props: IFormFieldProps) {
    const { setProcessTemplate, curProcess } = props;

    return (
        <>
            <Button variant="outlined">Add Date Field</Button>
        </>
    );
}

function NumberField(props: IFormFieldProps) {
    const { setProcessTemplate, curProcess } = props;

    return (
        <>
            <Button variant="outlined">Add Number Field</Button>
        </>
    );
}
function BooleanField(props: IFormFieldProps) {
    const { setProcessTemplate, curProcess } = props;

    return (
        <>
            <Button variant="outlined">Add Boolean Field</Button>
        </>
    );
}
function SelectField(props: IFormFieldProps) {
    const { setProcessTemplate, curProcess } = props;

    return (
        <>
            <Button variant="outlined">Add Select Field</Button>
        </>
    );
}