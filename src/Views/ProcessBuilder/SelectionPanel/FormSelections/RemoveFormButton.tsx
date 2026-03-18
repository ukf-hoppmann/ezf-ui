import { RemoveCircle } from "@mui/icons-material";
import { Button } from "@mui/material";
import { useFormTemplateContext, useProcessTemplateContext } from "../../ProcessBuilderContext";




export function RemoveForm() {
    
    const {curFormTemplate, removeForm, setCurFormTemplate} = useFormTemplateContext()
    const {processTemplate} = useProcessTemplateContext()

    const handleRemoveButtonClick = () => {
        let formToRemove = processTemplate.forms.filter((form) => form.form_id === curFormTemplate.form_id)[0]
        if (formToRemove.active === null) {
            console.log("Form is not persisted yet, cannot remove.");
            removeForm(formToRemove);
            // updateForm({ updatedForm: formToRemove, switchToNewForm: false, removeForm: true });
        } else{
            formToRemove.active = false
            formToRemove.form_position = -1
            formToRemove.form_fields = formToRemove.form_fields?.map(field => ({...field, active: false}))
            
            setCurFormTemplate(formToRemove);

            // updateForm({ updatedForm: formToRemove, switchToNewForm: false, removeForm: false });
        }
    };

    return (
        <Button
            variant="outlined"
            onClick={handleRemoveButtonClick}
            fullWidth
            children={"Remove"}
            startIcon={<RemoveCircle />}
        />
    );
}


