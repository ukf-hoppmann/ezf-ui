import FormStepper from "./FormStepper";
import { useAppSelector } from "../../../Redux/General/GetSelectors";


export default function ProcessComponent() {

    const curProcess = useAppSelector((state) => state.patientManager.curProcess)

    
    return (
        <>
            {curProcess ? <FormStepper /> : <h4> No process selected</h4>}
        
        </>

    )   
}
