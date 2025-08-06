import { Button, Divider, FormControlLabel, Grid2, Stack, TextField, Typography } from "@mui/material";
import { IForm, IProcess } from "../../../Redux/Entities/ProcessManagerEntities";
import { AddForm, EditForm, RemoveForm } from "./FormElements";
import { initProcess } from "../ProcessBuilderMainView";
import TemplateLoader from "../TemplateLoader";
import BuilderStringField from "./BuilderStringField";
import BuilderBooleanField from "./BuilderBooleanField";
import BuilderIntegerField from "./BuilderIntegerField";
import BuilderFloatField from "./BuilderFloatField";
import BuidlerDateTimeField from "./BuilderDateTimeField";
import BuilderDateField from "./BuilderDateField";
import BuilderEnumField from "./BuilderEnumField";
import { Label, LabelImportant } from "@mui/icons-material";


interface ElementChooserProps {
    curProcess: IProcess;
    setProcessTemplate: (template: IProcess) => void;
    curForm: IForm;
    setCurForm: (form: IForm) => void;
}



export default function ElementChooser(props: ElementChooserProps) {

    const { setProcessTemplate, curProcess, curForm, setCurForm } = props;


    return (

        <Grid2 
            container 
            spacing={1} 
            justifyContent='center'
            alignItems='center'
        >

            <Grid2 size={12}>
                <TemplateLoader setProcessTemplate={setProcessTemplate}/>
            </Grid2>

            <Grid2 size={12}>
                <ResetButton setProcessTemplate={setProcessTemplate} setCurForm={setCurForm} />
            </Grid2>

            <Grid2 size={12}>
                <Stack direction={'column'} spacing={1}>
                    <Divider />
                    <FormControlLabel 
                        label={'Forms'}
                        control={<LabelImportant />}
                    />

                </Stack>
            </Grid2>

            <Grid2 size={12}>
                <AddForm setProcessTemplate={setProcessTemplate} curProcess={curProcess} />
            </Grid2>

            <Grid2 size={6}>
                <EditForm setProcessTemplate={setProcessTemplate} curProcess={curProcess} curForm={curForm} />
            </Grid2>

            <Grid2 size={6}>
                <RemoveForm setProcessTemplate={setProcessTemplate} curProcess={curProcess} curForm={curForm} />
            </Grid2>

            <Grid2 size={12}>
                <Stack direction={'column'} spacing={1}>
                    <Divider />
                    <FormControlLabel 
                        label={'Fields'}
                        control={<LabelImportant />}
                    />

                </Stack>
            </Grid2>


            <Grid2 size={8} >
                <BuilderStringField />
            </Grid2>
            
            <Grid2 size={8}>
                <BuilderBooleanField />
            </Grid2>

            <Grid2 size={8}>
                <BuilderIntegerField />
            </Grid2>

            <Grid2 size={8}>
                <BuilderFloatField />
            </Grid2>

            <Grid2 size={8}>
                <BuidlerDateTimeField />
            </Grid2>

            <Grid2 size={8}>
                <BuilderDateField />
            </Grid2>

            <Grid2 size={8}>
                <BuilderEnumField />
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