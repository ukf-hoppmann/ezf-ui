import { Button, Grid2 } from "@mui/material";
import { IForm, IProcess } from "../../../Redux/Entities/ProcessManagerEntities";
import { AddForm, RemoveForm } from "./FormElements";
import { initProcess } from "../ProcessBuilderMainView";
import StringField from "./StringField";
import TemplateLoader from "../TemplateLoader";
import BooleanField from "./Boolean";


interface ElementChooserProps {
    curProcess: IProcess;
    setProcessTemplate: (template: IProcess) => void;
    curForm: IForm;
    setCurForm: (form: IForm) => void;
}



export default function ElementChooser(props: ElementChooserProps) {

    const { setProcessTemplate, curProcess, curForm, setCurForm } = props;


    return (

        <Grid2 container spacing={1}>

            <Grid2 size={6}>
                <TemplateLoader setProcessTemplate={setProcessTemplate}/>
            </Grid2>
            <Grid2 size={6}>
                <ResetButton setProcessTemplate={setProcessTemplate} setCurForm={setCurForm} />
            </Grid2>

            <Grid2 size={6}>
                <AddForm setProcessTemplate={setProcessTemplate} curProcess={curProcess} />
            </Grid2>
            <Grid2 size={6}>
                <RemoveForm setProcessTemplate={setProcessTemplate} curProcess={curProcess} curForm={curForm} />
            </Grid2>

            <Grid2 size={12}>
                <StringField />
            </Grid2>
            <Grid2 size={12}>
                <BooleanField curProcess={curProcess} curForm={curForm}/>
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
    setCurForm: (form: IForm) => void;
}

function ResetButton(props: ResetButtonProps) {
    const { setProcessTemplate, setCurForm } = props;

    const handleReset = () => {
        const newProcessTemplate = initProcess(); // Create a new process template
        setProcessTemplate(newProcessTemplate);
        setCurForm(newProcessTemplate.forms[0]); // Set the current form to the first form in the new template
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





// function DateField(props: IFormFieldProps) {
//     const { setProcessTemplate, curProcess } = props;

//     return (
//         <>
//             <Button
//                 variant="outlined"
//                 fullWidth
//             >Add Date Field</Button>
//         </>
//     );
// }

// function NumberField(props: IFormFieldProps) {
//     const { setProcessTemplate, curProcess } = props;

//     return (
//         <>
//             <Button
//                 variant="outlined"
//                 fullWidth
//             >Add Number Field</Button>
//         </>
//     );
// }
// function BooleanField(props: IFormFieldProps) {
//     const { setProcessTemplate, curProcess } = props;

//     return (
//         <>
//             <Button
//                 variant="outlined"
//                 fullWidth
//             >Add Boolean Field</Button>
//         </>
//     );
// }
// function SelectField(props: IFormFieldProps) {
//     const { setProcessTemplate, curProcess } = props;

//     return (
//         <>
//             <Button
//                 variant="outlined"
//                 fullWidth
//             >Add Select Field</Button>
//         </>
//     );
// }