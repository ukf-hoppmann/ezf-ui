import { Button } from "@mui/material";
import { createNewForm, IProcess } from "../../../Redux/Entities/ProcessManagerEntities";



interface AddFormProps {
    setProcessTemplate: (template: IProcess) => void;
    curProcess: IProcess
}

export default function AddForm(props: AddFormProps) {
    const { curProcess, setProcessTemplate } = props;

    const handleButtonClick = () => {
        let newFormTemplate = createNewForm();
        let curProcessCopy = { ...curProcess };
        newFormTemplate.form_position = curProcessCopy.forms?.length || 0; // Set position based on current number of forms
        console.log("Adding new form to process:", newFormTemplate);

        curProcessCopy.forms?.push(newFormTemplate);
        console.log("New form added to process:", curProcessCopy);
        setProcessTemplate(curProcessCopy);

    };

    return (
            <Button
                variant="outlined"
                onClick={handleButtonClick}
                fullWidth
            >Add Form</Button>
    );
}


interface IFormFieldProps { 
    setProcessTemplate: (template: IProcess) => void; 
    curProcess: IProcess;


}