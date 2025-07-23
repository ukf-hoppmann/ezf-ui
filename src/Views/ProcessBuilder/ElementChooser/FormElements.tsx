import { Button } from "@mui/material";
import { createNewForm, IForm, IProcess } from "../../../Redux/Entities/ProcessManagerEntities";



interface FormElementsProps {
    setProcessTemplate: (template: IProcess) => void;
    curProcess: IProcess
}

export function AddForm(props: FormElementsProps) {
    const { curProcess, setProcessTemplate } = props;

    const handleButtonClick = () => {
        let newFormTemplate = createNewForm();
        let curProcessCopy = { ...curProcess };
        newFormTemplate.form_position = curProcessCopy.forms?.length || 0; // Set position based on current number of forms
        // console.log("Adding new form to process:", newFormTemplate);

        curProcessCopy.forms?.push(newFormTemplate);
        // console.log("New form added to process:", curProcessCopy);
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


interface RemoveFormProps extends FormElementsProps {
    curForm: IForm;
}


export function RemoveForm(props: RemoveFormProps) {
    const { curProcess, setProcessTemplate, curForm } = props;
    
    const handleButtonClick = () => {
        let curProcessCopy = { ...curProcess };
        curProcessCopy.forms = curProcessCopy.forms?.filter(form => form.form_id !== curForm?.form_id) || [];

        curProcessCopy.forms.forEach((form, idx) => {
            form.form_position = idx;
        });
        
        setProcessTemplate(curProcessCopy);
    };

    return (
        <Button
            variant="outlined"
            onClick={handleButtonClick}
            fullWidth
        >Remove Form</Button>
    );
}


