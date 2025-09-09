import { RemoveCircle } from "@mui/icons-material";
import { Button } from "@mui/material";
import { IForm, IProcess } from "../../../../Redux/Entities/ProcessManagerEntities";



interface RemoveFormProps {
    curProcess: IProcess
    curForm: IForm
    updateForm: (args: {updatedForm: IForm, switchToNewForm: boolean, removeForm: boolean}) => void
}


export function RemoveForm(props: RemoveFormProps) {
    const { curProcess, curForm, updateForm} = props;
    
    const handleButtonClick = () => {
        let formToRemove = curProcess.forms.filter((form) => form.form_id === curForm.form_id)[0]
        if (formToRemove.active === null) {
            console.log("Form is not persisted yet, cannot remove.");
            updateForm({ updatedForm: formToRemove, switchToNewForm: false, removeForm: true });
        } else{
            formToRemove.active = false
            formToRemove.form_position = -1
            formToRemove.form_fields = formToRemove.form_fields?.map(field => ({...field, active: false}))
            updateForm({ updatedForm: formToRemove, switchToNewForm: false, removeForm: false });
        }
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


