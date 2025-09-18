import { AddCircle } from "@mui/icons-material";
import { Button, Grid2, TextField } from "@mui/material";
import { IConfirmationModalInfo } from "../../../../Redux/Entities/ModalEntities";
import { IProcess } from "../../../../Redux/Entities/ProcessManagerEntities";
import { confirmationModalThunkWithBody } from "../../../../Redux/LoggingAndUserinteractions/ModalThunk";
import { useAppDispatch } from "../../../../Redux/ReduxStore";
import { initProcess } from "../../ProcessBuilderMainView";

interface NewProcessButtonProps {
    setProcessTemplate: (template: IProcess) => void;
}

export default function NewProcessButton(props: NewProcessButtonProps) {
    const { setProcessTemplate } = props;
    const dispatch = useAppDispatch()

    const handleButtonClick = async () => {
        let newProcessTemplate = initProcess(); // Create a new process template
        
        const confirmationObject = {
            alertType: undefined,
            modalHeader: 'Choose process name'
        } as IConfirmationModalInfo

        const response = await dispatch(confirmationModalThunkWithBody(confirmationObject, ProcessNameModalBody, newProcessTemplate))
        
        if (response.buttonSelection) {
            newProcessTemplate = response.data
            setProcessTemplate(newProcessTemplate);
        }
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



export function ProcessNameModalBody(processData: IProcess ) {


    return (
        <>
            <Grid2 size={12}>
               <TextField
                   label="Process Name"
                //    defaultValue={processData.process_name}
                   onChange={(event) => processData.process_name = event.currentTarget.value}
                   fullWidth
               />
            </Grid2>
        </>
    )
}