import { AddCircle } from "@mui/icons-material";
import { Button } from "@mui/material";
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