import { AddCircle } from "@mui/icons-material";
import { Button, Grid2, TextField } from "@mui/material";
import { IProcess } from "../../../../Redux/Entities/ProcessManagerEntities";
import { initProcess } from "../../ProcessBuilderMainView";

interface NewProcessButtonProps {
    setProcessTemplate: (template: IProcess) => void;
}

export default function NewProcessButton(props: NewProcessButtonProps) {
    const { setProcessTemplate } = props;


    return (
        <Button
            variant="outlined" 
            onClick={() => setProcessTemplate(initProcess())}
            fullWidth
            children={"New"}
            startIcon={<AddCircle />}
        />
    );
}



export function ProcessNameModalBody(processData: IProcess ) {

    return (
        <>
            <Grid2 size={12}>
               <TextField
                   label="Process Name"
                   onChange={(event) => processData.process_name = event.currentTarget.value}
                   fullWidth
               />
            </Grid2>
        </>
    )
}