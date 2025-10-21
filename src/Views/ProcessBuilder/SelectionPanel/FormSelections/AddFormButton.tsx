import { AddCircle } from "@mui/icons-material";
import { Button } from "@mui/material";
import { v4 as uuidv4 } from 'uuid';
import logger from "../../../../General/Logging/logger";
import { IConfirmationModalInfo } from "../../../../Redux/Entities/ModalEntities";
import { createNewForm, IForm, IProcess } from "../../../../Redux/Entities/ProcessManagerEntities";
import { confirmationModalThunkWithBody } from "../../../../Redux/LoggingAndUserinteractions/ModalThunk";
import { useAppDispatch } from "../../../../Redux/ReduxStore";
import AddOrEditFormModalBody from "./ModalBody";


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
    const dispatch = useAppDispatch()

    const handleButtonClick = async () => {

        let newFormTemplate = createNewForm();
        newFormTemplate.form_name = curProcess.process_name + "_" + uuidv4()
        
        const confirmationObject = {
            alertType: undefined,
            modalHeader: 'Add informations for new Form',
        } as IConfirmationModalInfo
        
        const response = await dispatch(confirmationModalThunkWithBody(confirmationObject, AddOrEditFormModalBody, newFormTemplate))
        
        if (response.buttonSelection) {

            
            newFormTemplate = response.data
            let curProcessCopy = { ...curProcess };
            newFormTemplate.form_position = curProcessCopy.forms?.length || 0; // Set position based on current number of forms
            
            logger({
                logLevel: 'debug',
                element: "AddFormButton.AddForm",
                logMessage: "Adding new Form to Process: " + curProcess.process_name,
            })


            curProcessCopy.forms?.push(newFormTemplate);
            setProcessTemplate(curProcessCopy);
            updateForm({updatedForm: newFormTemplate, switchToNewForm: true, removeForm: false})
        }
        

    };

    return (
        <Button
            variant="outlined"
            onClick={handleButtonClick}
            fullWidth
            children={"Add Form"}
            startIcon={<AddCircle />}
        />
    );
}