import { Button } from "@mui/material";
import { IConfirmationModalInfo } from "../../../../Redux/Entities/ModalEntities";
import { IForm, IProcess } from "../../../../Redux/Entities/ProcessManagerEntities"
import { confirmationModalThunkWithBody } from "../../../../Redux/LoggingAndUserinteractions/ModalThunk";
import { useAppDispatch } from "../../../../Redux/ReduxStore";
import AddOrEditFormModalBody from "./ModalBody";
import { Edit } from "@mui/icons-material";

interface IEditFormProps {
    setProcessTemplate: (template: IProcess) => void;
    curProcess: IProcess
    curForm: IForm
}

export function EditForm(props: IEditFormProps) {

    const {setProcessTemplate, curProcess, curForm} = props
    const dispatch = useAppDispatch()

    const handleEditButtonClick = async () => {
        let newFormTemplate = structuredClone(curForm)
         const confirmationObject = {
            alertType: undefined,
            modalHeader: 'Add informations for new Form',
        } as IConfirmationModalInfo
        
        
        const response = await dispatch(confirmationModalThunkWithBody(confirmationObject, AddOrEditFormModalBody, newFormTemplate))
        
        if (response.buttonSelection) {
            newFormTemplate = response.data
            let curProcessCopy = { ...curProcess };
            curProcessCopy.forms = curProcessCopy.forms.map(origForm => 
                origForm.form_id === newFormTemplate.form_id ? newFormTemplate : origForm
            ) || []
            setProcessTemplate(curProcessCopy);
        }

    }

    return (
        <Button
            variant="outlined"
            fullWidth
            onClick={handleEditButtonClick}
            children={"Edit"}
            startIcon={<Edit />}
        />
    )
}