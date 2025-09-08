import { LabelImportant } from "@mui/icons-material";
import { FormControlLabel, Grid2 } from "@mui/material";
import { IForm, IProcess } from "../../../../Redux/Entities/ProcessManagerEntities";
import { AddForm } from "./AddFormButton";
import { EditForm } from "./EditFormButton";
import { RemoveForm } from "./RemoveFormButton";



export interface IFormSelectionProps{
        curProcess: IProcess;
        setProcessTemplate: (template: IProcess) => void;
        // setCurForm: (form: IForm) => void;
        updateForm: (args: {updatedForm: IForm, switchToNewForm: boolean}) => void
        curForm: IForm;
}

export default function FormSelections (props: IFormSelectionProps) {

    const {curForm, curProcess, updateForm, setProcessTemplate} = props

    return (
        <>
            <Grid2 size={12}>
                    <FormControlLabel 
                        label={'Forms'}
                        control={<LabelImportant />}
                    />

            </Grid2>

            <Grid2 size={12}>
                <AddForm setProcessTemplate={setProcessTemplate} curProcess={curProcess} />
            </Grid2>

            <Grid2 size={6}>
                <EditForm setProcessTemplate={setProcessTemplate} curProcess={curProcess} curForm={curForm} />
            </Grid2>

            <Grid2 size={6}>
                <RemoveForm setProcessTemplate={setProcessTemplate} curProcess={curProcess} curForm={curForm} updateForm={updateForm} />
            </Grid2>
        </>

    )
}

