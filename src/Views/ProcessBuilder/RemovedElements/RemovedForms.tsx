import { Box } from "@mui/material";
import { IForm, IProcess } from "../../../Redux/Entities/ProcessManagerEntities";

interface IRemovedFormFieldProps {
    curProcess: IProcess
}

export default function RemovedForms({ curProcess }: IRemovedFormFieldProps) {

    return (
        curProcess.forms?.map((form: IForm) =>
            (form.active || form.active === null) ? null : <RemovedElement curForm={form} key={form.form_id} />
        )   
    )

}




interface IRemovedElement {
    curForm: IForm
}

function RemovedElement({curForm}: IRemovedElement) {

    const handleButtonClick = () => {
        curForm.active = true
    }

    return (

        <Box

            children={curForm.form_label}
        />


        // <Button 
        //     onClick={e => handleButtonClick()}
        //     variant="outlined"
        // />
        // <div>{curForm.form_label}</div>
    )
}