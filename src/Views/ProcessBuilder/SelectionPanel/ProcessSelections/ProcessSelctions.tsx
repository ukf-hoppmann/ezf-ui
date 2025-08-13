import { Divider, Grid2 } from "@mui/material";
import { IForm, IProcess } from "../../../../Redux/Entities/ProcessManagerEntities";
import ResetButton from "./ResetProcessButton";
import TemplateLoader from "./TemplateLoader";
import FormSelections from "../FormSelections/FormSelections";
import FieldChooser from "../FieldSelections/FieldChooser";


interface IProcessSelectionsProps {
    curForm: IForm
    curProcess: IProcess
    setProcessTemplate: (template: IProcess) => void;
    setCurForm: (form: IForm) => void;
}

export default function ProcessSelections(props: IProcessSelectionsProps) {
    const { setProcessTemplate, setCurForm, curForm, curProcess} = props; 


    return (
        <>
            <Grid2 size={12}>
                <TemplateLoader 
                    setProcessTemplate={setProcessTemplate}
                />
            </Grid2>

            <Grid2 size={12}>
                <ResetButton 
                    setCurForm={setCurForm}
                    setProcessTemplate={setProcessTemplate}
                />
            </Grid2>

            <Grid2 size={12}>
                <Divider />
            </Grid2>

            <FormSelections 
                setProcessTemplate={setProcessTemplate}
                curForm={curForm}
                curProcess={curProcess}
            />

            <FieldChooser />
        </>
    )
}