import { Edit } from "@mui/icons-material";
import { Button } from "@mui/material";
import { IConfirmationModalInfo } from "../../../../Redux/Entities/ModalEntities";
import { IProcess } from "../../../../Redux/Entities/ProcessManagerEntities";
import { confirmationModalThunkWithBody } from "../../../../Redux/LoggingAndUserinteractions/ModalThunk";
import { useAppDispatch } from "../../../../Redux/ReduxStore";
import { ProcessNameModalBody } from "./NewProcessButton";


interface IRenameTemplateButtonProps {
    templateData: IProcess;
    setTemplateData: (template: IProcess) => void;
}

export default function RenameTemplateButton({ templateData, setTemplateData }: IRenameTemplateButtonProps) {

    const dispatch = useAppDispatch()

    const handleRename = async() => {
        const confirmationObject = {
            alertType: undefined,
            modalHeader: 'Choose process name'
        } as IConfirmationModalInfo
        
        const response = await dispatch(confirmationModalThunkWithBody(confirmationObject, ProcessNameModalBody, structuredClone(templateData)))
        
        if (response.buttonSelection) {
            templateData = response.data
            setTemplateData(response.data)
        }
    }

    return (
        <Button
            variant="outlined"
            onClick={handleRename}
            fullWidth
            children={"Rename"}
            startIcon={<Edit />}
        />
    );
}