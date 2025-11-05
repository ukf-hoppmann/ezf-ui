import { AddCircle } from "@mui/icons-material";
import { Button } from "@mui/material";
import { v4 as uuidv4 } from 'uuid';
import logger from "../../../../General/Logging/logger";
import { createNewForm, IForm, IProcess } from "../../../../Redux/Entities/ProcessManagerEntities";


interface IFormElementsProps {
    updateForm: (args: {updatedForm: IForm, switchToNewForm: boolean, removeForm: boolean}) => void
    setProcessTemplate: (template: IProcess) => void;
    curProcess: IProcess
}

export function AddForm({
    curProcess,
    setProcessTemplate,
    updateForm
}: IFormElementsProps) {

    const handleButtonClick = async () => {

        let newFormTemplate = createNewForm();
        newFormTemplate.form_name = curProcess.process_name + "_" + uuidv4()
        
        let curProcessCopy = { ...curProcess };
        newFormTemplate.form_position = curProcessCopy.forms?.length || 0; // Set position based on current number of forms

        logger({
            logLevel: 'debug',
            element: "AddFormButton.AddForm",
            message: "Adding new Form to Process: " + curProcess.process_name,
        })


        curProcessCopy.forms?.push(newFormTemplate);
        setProcessTemplate(curProcessCopy);
        updateForm({updatedForm: newFormTemplate, switchToNewForm: true, removeForm: false})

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