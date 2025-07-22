import { Button, Grid2, Stack } from "@mui/material";
import { createNewForm, createNewProcess, IProcess } from "../../Redux/Entities/ProcessManagerEntities";
import { useEffect } from "react";
import TemplateLoader from "./TemplateLoader";
import AddForm from "./ElementChooser/AddForm";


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

        <Grid2 container spacing={1}>
            <Grid2 size={6}>
                <TemplateLoader setProcessTemplate={setProcessTemplate}/>
            </Grid2>
            <Grid2 size={6}>
                <ResetButton setProcessTemplate={setProcessTemplate} />
            </Grid2>

            <Grid2 size={6}>
                <AddForm setProcessTemplate={setProcessTemplate} curProcess={curProcess} />
            </Grid2>
            <Grid2 size={6}>
            </Grid2>

            <Grid2 size={6}>
                <StringField setProcessTemplate={setProcessTemplate} curProcess={curProcess} />
            </Grid2>
            <Grid2 size={6}>
            </Grid2>

            <Grid2 size={6}>
                <DateField setProcessTemplate={setProcessTemplate} curProcess={curProcess} />
            </Grid2>
            <Grid2 size={6}>
            </Grid2>

            <Grid2 size={6}>
                <NumberField setProcessTemplate={setProcessTemplate} curProcess={curProcess} />
            </Grid2>
            <Grid2 size={6}>
            </Grid2>

            <Grid2 size={6}>
                <BooleanField setProcessTemplate={setProcessTemplate} curProcess={curProcess} />
            </Grid2>
            <Grid2 size={6}>
            </Grid2>

            <Grid2 size={6}>
                <SelectField setProcessTemplate={setProcessTemplate} curProcess={curProcess} />
            </Grid2>
            <Grid2 size={6}>
            </Grid2>
        </Grid2>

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
        <Button 
            variant="outlined" 
            onClick={handleReset}
            fullWidth
        >
            Reset Process
        </Button>
    );
}







function StringField(props: IFormFieldProps) {
    const { setProcessTemplate, curProcess } = props;


    return (
        <>
            <Button
                variant="outlined"
                fullWidth
            >Add String Field</Button>
        </>
    );
}

function DateField(props: IFormFieldProps) {
    const { setProcessTemplate, curProcess } = props;

    return (
        <>
            <Button
                variant="outlined"
                fullWidth
            >Add Date Field</Button>
        </>
    );
}

function NumberField(props: IFormFieldProps) {
    const { setProcessTemplate, curProcess } = props;

    return (
        <>
            <Button
                variant="outlined"
                fullWidth
            >Add Number Field</Button>
        </>
    );
}
function BooleanField(props: IFormFieldProps) {
    const { setProcessTemplate, curProcess } = props;

    return (
        <>
            <Button
                variant="outlined"
                fullWidth
            >Add Boolean Field</Button>
        </>
    );
}
function SelectField(props: IFormFieldProps) {
    const { setProcessTemplate, curProcess } = props;

    return (
        <>
            <Button
                variant="outlined"
                fullWidth
            >Add Select Field</Button>
        </>
    );
}