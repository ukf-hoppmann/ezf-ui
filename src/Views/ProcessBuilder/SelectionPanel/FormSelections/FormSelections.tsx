import { LabelImportant } from "@mui/icons-material";
import { FormControlLabel, Grid2, Stack } from "@mui/material";
import { IForm, IProcess } from "../../../../Redux/Entities/ProcessManagerEntities";
import { AddForm } from "./AddFormButton";
import { RemoveForm } from "./RemoveFormButton";
import { EditForm } from "./EditFormButton";



export interface IFormSelectionProps{
        curProcess: IProcess;
        setProcessTemplate: (template: IProcess) => void;
        curForm: IForm;
}

export default function FormSelections (props: IFormSelectionProps) {

    const {curForm, curProcess, setProcessTemplate} = props

    return (
        <>
            <Grid2 size={12}>
                <Stack direction={'column'} spacing={1}>
                    {/* <Divider /> */}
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
        </>

    )
}

