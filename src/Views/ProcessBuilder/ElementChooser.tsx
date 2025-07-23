import { useDraggable } from "@dnd-kit/core";
import { Button, Grid2, TextField } from "@mui/material";
import { useEffect } from "react";
import { createNewProcess, IProcess } from "../../Redux/Entities/ProcessManagerEntities";
import AddForm from "./ElementChooser/AddForm";
import TemplateLoader from "./TemplateLoader";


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
                <RemoveForm setProcessTemplate={setProcessTemplate} curProcess={curProcess}/>
            </Grid2>

            <Grid2 size={6}>
                <StringField setProcessTemplate={setProcessTemplate} curProcess={curProcess} />
            </Grid2>
            <Grid2 size={6}>
            </Grid2>

            {/*<Grid2 size={6}>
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
            </Grid2> */}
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




function RemoveForm(props: IFormFieldProps) {
    const { setProcessTemplate, curProcess } = props;


    return (
        <>
            <Button
                variant="outlined"
                fullWidth
            >Remove Form</Button>
        </>
    );
}






function StringField(props: IFormFieldProps) {
    const { setProcessTemplate, curProcess } = props;
    const {attributes, listeners, setNodeRef, transform} = useDraggable({
        id: 'string-field',
    })

    const style = {
        transform: CSS,
    };



    return (
        <>
            <TextField
                ref={setNodeRef}
                label="String field"
                variant="outlined"
                fullWidth
                disabled
                style={style}
                // onChange={handleInputChange} // Add your input change handler here
            />
            
            {/* <Button
                variant="outlined"
                fullWidth
            >Add String Field</Button> */}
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