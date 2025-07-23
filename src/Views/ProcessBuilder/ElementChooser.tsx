import { useDraggable } from "@dnd-kit/core";
import { CSS } from "@dnd-kit/utilities";
import { Button, Grid2, TextField } from "@mui/material";
import { createNewField, createNewProcess, IFieldTypes, IForm, IFormField, IProcess } from "../../Redux/Entities/ProcessManagerEntities";
import { AddForm, RemoveForm } from "./ElementChooser/FormElements";
import TemplateLoader from "./TemplateLoader";
import { data } from "react-router";
import { useMemo } from "react";
import { create } from "@mui/material/styles/createTransitions";
import { initProcess } from "./ProcessBuilderMainView";


interface ElementChooserProps {
    curProcess: IProcess;
    setProcessTemplate: (template: IProcess) => void;
    curForm: IForm;
}



export default function ElementChooser(props: ElementChooserProps) {

    const { setProcessTemplate, curProcess, curForm } = props;

    // useEffect(() => {
    //     // This effect runs when curProcess changes
    //     console.log("Current process updated:", curProcess);
        
    // }, [curProcess]);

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
                <RemoveForm setProcessTemplate={setProcessTemplate} curProcess={curProcess} curForm={curForm} />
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
        const newProcessTemplate = initProcess(); // Create a new process template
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




function StringField() {
    // Use useMemo to only create the field once per mount
    // const fieldData: IFormField = useMemo(() => createNewField('str'), []);

    const {attributes, listeners, setNodeRef, transform} = useDraggable({
        id: "string-field",
        data: createNewField('str'),
    })

    const style = {
        transform: CSS.Translate.toString(transform),
    };


    return (
        <>
            <TextField
                ref={setNodeRef}
                {...listeners}
                {...attributes}
                label="String field"
                variant="filled"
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