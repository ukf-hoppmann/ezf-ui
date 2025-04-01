import FormStepper from "./FormStepper";
import { useAppSelector } from "../../../Redux/General/GetSelectors";
import FormStepper2 from "./FormStepper2";


export default function ProcessComponent() {

    const curProcess = useAppSelector((state) => state.patientManager.curProcess)

    
    return (
        <>
            {curProcess ? <FormStepper /> : <h4> No process selected</h4>}
            

            {/* {curProcess ? <FormStepper2 /> : <h4> No process selected</h4>} */}
        
        </>

    )   
}
