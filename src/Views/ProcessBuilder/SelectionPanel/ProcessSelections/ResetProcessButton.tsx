import { Button } from "@mui/material";
import { IForm, IProcess } from "../../../../Redux/Entities/ProcessManagerEntities";
import { initProcess } from "../../ProcessBuilderMainView";

interface ResetButtonProps {
    setProcessTemplate: (template: IProcess) => void;
    setCurForm: (form: IForm) => void;
}

export default function ResetButton(props: ResetButtonProps) {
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