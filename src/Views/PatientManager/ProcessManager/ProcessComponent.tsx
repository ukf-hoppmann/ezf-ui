import { Box } from "@mui/material";
import {useGetFormListByProcessIdQuery } from "../../../Redux/ProcessManager/ProcessManagerApi";
import FormStepper from "./FormStepper";

interface ProcessComponentProps {
    processId: string;
}

export default function ProcessComponent(props: ProcessComponentProps) {
    const { processId } = props;

    if (processId === ""){
        return null
    }

    const formList = useGetFormListByProcessIdQuery(processId);
    
    return (
        <Box>
           
            <Box key={formList.data && formList.data.process_id}>
                <p> {formList.data && formList.data.process_id} <br></br>
                {formList.data && formList.data.process_name} </p>
                
                
            </Box>


             <FormStepper process={formList.data}>

             </FormStepper>
        </Box>
            
    )
}
