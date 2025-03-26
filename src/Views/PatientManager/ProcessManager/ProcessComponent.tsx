import { Box } from "@mui/material";
import FormStepper from "./FormStepper";
import { useAppSelector } from "../../../Redux/General/GetSelectors";
import { useGetFormListByProcessIdQuery } from "../../../Redux/PatientManager/PatientManagerApi";



export default function ProcessComponent() {

    const curProcess = useAppSelector((state) => state.patientManager.curProcess)
    const formList = useGetFormListByProcessIdQuery(curProcess?.process_id ?? "", {skip: curProcess === null });


    console.log(curProcess)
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
