import { useDraggable } from "@dnd-kit/core";
import { CSS } from "@dnd-kit/utilities";
import { Tab } from "@mui/icons-material";
import { FormControlLabel } from "@mui/material";
import { IForm } from "../../../Redux/Entities/ProcessManagerEntities";
import { useProcessBuilderContext } from "../ProcessBuilderContext/ProcessBuilderContext";

export default function RemovedForms() {

    const {processTemplate} = useProcessBuilderContext()

    return (
        processTemplate.forms?.map((form: IForm) =>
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

    )
}