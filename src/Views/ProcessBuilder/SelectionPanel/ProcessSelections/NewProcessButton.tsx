import { AddCircle } from "@mui/icons-material";
import { Button, Grid2, TextField } from "@mui/material";
import { IConfirmationModalInfo } from "../../../../Redux/Entities/ModalEntities";
import { IForm, IProcess } from "../../../../Redux/Entities/ProcessManagerEntities";
import { confirmationModalThunkWithBody } from "../../../../Redux/LoggingAndUserinteractions/ModalThunk";
import { useAppDispatch } from "../../../../Redux/ReduxStore";
import { initProcess } from "../../ProcessBuilderMainView";

interface NewProcessButtonProps {
    setProcessTemplate: (template: IProcess) => void;
    setCurForm: (form: IForm) => void;
}

export default function NewProcessButton(props: NewProcessButtonProps) {
    const { setProcessTemplate, setCurForm } = props;
    const dispatch = useAppDispatch()

    const handleReset = async () => {
        let newProcessTemplate = initProcess(); // Create a new process template
        
        const confirmationObject = {
            alertType: undefined,
            modalHeader: 'Choose process name'
        } as IConfirmationModalInfo

        const response = await dispatch(confirmationModalThunkWithBody(confirmationObject, ProcessNameModalBody, newProcessTemplate))
        
        if (response.buttonSelection) {
            newProcessTemplate = response.data
            setProcessTemplate(newProcessTemplate);
            setCurForm(newProcessTemplate.forms[0]); // Set the current form to the first form in the new template
        }
    };

    return (
        <Button
            variant="outlined" 
            onClick={handleReset}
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
                   defaultValue={processData.process_name}
                   onChange={(event) => processData.process_name = event.currentTarget.value}
                   fullWidth
               />
            </Grid2>
        </>
    )
}