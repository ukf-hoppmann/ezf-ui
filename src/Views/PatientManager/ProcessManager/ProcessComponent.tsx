import { Box } from "@mui/material";
import {useGetFormListByProcessIdQuery } from "../../../Redux/ProcessManager/ProcessManagerApi";
import FormStepper from "./FormStepper";
import { useAppSelector } from "../../../Redux/General/GetSelectors";


// interface ProcessComponentProps {
//     curProcess: Process | null
// }

export default function ProcessComponent() {

    const curProcess = useAppSelector((state) => state.patientManager.curProcess)
    const formList = useGetFormListByProcessIdQuery(curProcess?.process_id ?? "", {skip: curProcess === null});

    if (curProcess === null){
        return null
    }

    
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
