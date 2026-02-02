import { LabelImportant } from "@mui/icons-material";
import { FormControlLabel, Grid } from "@mui/material";
import { IForm, IProcess } from "../../../../Redux/Entities/ProcessManagerEntities";
import { AddForm } from "./AddFormButton";
import { RemoveForm } from "./RemoveFormButton";



export interface IFormSelectionProps{
        curProcess: IProcess;
        setProcessTemplate: (template: IProcess) => void;
        updateForm: (args: {updatedForm: IForm, switchToNewForm: boolean, removeForm: boolean}) => void
        curForm: IForm;
}

export default function FormSelections (props: IFormSelectionProps) {

    const {curForm, curProcess, updateForm, setProcessTemplate} = props

    return (
        <>
            <Grid size={12}>
                    <FormControlLabel 
                        label={'Forms'}
                        control={<LabelImportant />}
                    />

            </Grid>

            <Grid size={6}>
                <AddForm setProcessTemplate={setProcessTemplate} updateForm={updateForm} curProcess={curProcess} />
            </Grid>

            <Grid size={6}>
                <RemoveForm curProcess={curProcess} curForm={curForm} updateForm={updateForm} />
            </Grid>
        </>

    )
}

