import { RemoveCircle } from "@mui/icons-material";
import { Button } from "@mui/material";
import { IForm, IProcess } from "../../../../Redux/Entities/ProcessManagerEntities";



interface RemoveFormProps {
    curProcess: IProcess
    curForm: IForm
    // setCurForm: (form: IForm) => void;
    setProcessTemplate: (template: IProcess) => void;
    updateForm: (args: {updatedForm: IForm, switchToNewForm: boolean}) => void
}


export function RemoveForm(props: RemoveFormProps) {
    const { curProcess, curForm, updateForm, setProcessTemplate} = props;
    
    const handleButtonClick = () => {
        let curProcessCopy = { ...curProcess };

        let formToRemove = curProcess.forms.filter((form) => form.form_id === curForm.form_id)[0]
        formToRemove.active = false
        formToRemove.form_fields = formToRemove.form_fields?.map(field => ({...field, active: false}))
        updateForm({ updatedForm: formToRemove, switchToNewForm: false})

        
        // curProcessCopy.forms = curProcessCopy.forms?.map((form: IForm) =>
        //     form.form_id === curForm.form_id ? formToRemove : form
        // );

        // setProcessTemplate(curProcessCopy);
    };

    return (
        <Button
            variant="outlined"
            onClick={handleButtonClick}
            fullWidth
            children={"Remove"}
            startIcon={<RemoveCircle />}
        />
    );
}


