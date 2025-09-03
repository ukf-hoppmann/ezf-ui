import { Button } from "@mui/material";
import { IConfirmationModalInfo } from "../../../../Redux/Entities/ModalEntities";
import { createNewForm, IProcess } from "../../../../Redux/Entities/ProcessManagerEntities";
import { confirmationModalThunkWithBody } from "../../../../Redux/LoggingAndUserinteractions/ModalThunk";
import { useAppDispatch } from "../../../../Redux/ReduxStore";
import {v4 as uuidv4} from 'uuid'
import AddOrEditFormModalBody from "./ModalBody";
import { AddCircle } from "@mui/icons-material";


interface IFormElementsProps {
    setProcessTemplate: (template: IProcess) => void;
    curProcess: IProcess
}

export function AddForm(props: IFormElementsProps) {
    const { curProcess, setProcessTemplate } = props;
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
            curProcessCopy.forms?.push(newFormTemplate);
            setProcessTemplate(curProcessCopy);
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