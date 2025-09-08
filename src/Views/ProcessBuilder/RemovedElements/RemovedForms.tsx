import { useDraggable } from "@dnd-kit/core";
import { Tab } from "@mui/icons-material";
import { FormControlLabel } from "@mui/material";
import { IForm, IProcess } from "../../../Redux/Entities/ProcessManagerEntities";
import { CSS } from "@dnd-kit/utilities";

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

    const drag = useDraggable({
        id: "RemovedForm_" + curForm.form_id,
        data: curForm
    })
    
    const style = {
            transform: CSS.Translate.toString(drag.transform),
        };
    

    return (
        <FormControlLabel 
            control={<Tab fontSize="large"/>}
            ref={drag.setNodeRef}
            style={style}
            {...drag.listeners}
            {...drag.attributes}
            label={curForm.form_label}                
        />

        // <Box 
        //     children={curForm.form_label}
        //     ref={drag.setNodeRef}
        //     {...drag.listeners}
        //     {...drag.attributes}
        // />

        // <Chip
        //     label={curForm.form_label}
        //     // children={curForm.form_label}
        // />

        // <Box
            
        //     children={curForm.form_label}
        // />


        // <Button 
        //     onClick={e => handleButtonClick()}
        //     variant="outlined"
        // />
        // <div>{curForm.form_label}</div>
    )
}