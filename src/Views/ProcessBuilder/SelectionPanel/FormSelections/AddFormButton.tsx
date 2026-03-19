import { AddCircle } from "@mui/icons-material";
import { Button } from "@mui/material";
import { v4 as uuidv4 } from 'uuid';
import logger from "../../../../General/Logging/logger";
import { createNewForm } from "../../../../Redux/Entities/ProcessManagerEntities";
import { useProcessBuilderContext } from "../../ProcessBuilderContext";


export function AddForm() {

    // const {changeForm} = useFormTemplateContext()
    // const {setProcessTemplate, processTemplate} = useProcessTemplateContext()
    const {changeRootForm, setProcessTemplate, processTemplate} = useProcessBuilderContext()

    const handleButtonClick = async () => {

        let newFormTemplate = createNewForm();
        newFormTemplate.form_name = "Builder_form_" + uuidv4()
        
        let curProcessCopy = { ...processTemplate };
        newFormTemplate.form_position = curProcessCopy.forms?.length || 0; // Set position based on current number of forms

        logger({
            logLevel: 'debug',
            element: "AddFormButton.AddForm",
            message: "Adding new Form to Process: " + processTemplate.process_name,
        })

        curProcessCopy.forms?.push(newFormTemplate);
        setProcessTemplate(curProcessCopy);
        changeRootForm(newFormTemplate);

    };

    return (
        <Button
            variant="outlined"
            onClick={handleButtonClick}
            fullWidth
            children={"New"}
            startIcon={<AddCircle />}
        />
    );
}