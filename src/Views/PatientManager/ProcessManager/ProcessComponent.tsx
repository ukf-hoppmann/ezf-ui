import { Box } from "@mui/material";
import { useGetFieldListByFormIdQuery, useGetFormListByProcessIdQuery } from "../../../Redux/ProcessManager/ProcessManagerApi";
import { FormField } from "../../../Redux/Entities/ProcessManagerEntities";
import FormStepper from "./FormStepper";

interface ProcessComponentProps {
    processId: string;
}

export default function ProcessComponent(props: ProcessComponentProps) {
    const { processId } = props;

    const formList = useGetFormListByProcessIdQuery(processId);
    
    console.log("W")
    console.log(formList.data && formList.data.forms && formList.data.forms.map((form) => form.form_name))
    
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
