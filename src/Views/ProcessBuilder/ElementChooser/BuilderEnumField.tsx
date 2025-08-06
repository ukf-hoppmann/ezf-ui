import { useDraggable } from "@dnd-kit/core";
import { CSS } from "@dnd-kit/utilities";
import { Rule } from "@mui/icons-material";
import { FormControlLabel } from "@mui/material";
import { v4 as uuidv4 } from 'uuid';
import { createNewField } from "../../../Redux/Entities/ProcessManagerEntities";
import { IActiveData } from "../ProcessBuilderMainView";
import { NewFieldBaseChoices } from "./ModalChoices";


export default function BuilderEnumField() {
    
    const {attributes, listeners, setNodeRef, transform} = useDraggable({
        id: "NewEnumField",
        data: {
            modalBodyData: {...createNewField('date'), field_name: uuidv4()},
            modalBodyCallback: NewFieldBaseChoices,
        } as IActiveData ,
    })

    const style = {
        transform: CSS.Translate.toString(transform),
    };

    
    return (
        <FormControlLabel
            control={<Rule fontSize="large"/>}
            ref={setNodeRef}
            {...listeners}
            {...attributes}
            style={style}
            label={'Enum field'}                
        />
        // <>
        //     <TextField
        //         select
        //         type="enum"
        //         ref={setNodeRef}
        //         {...listeners}
        //         {...attributes}
        //         label="Enum field"
        //         variant="filled"
        //         fullWidth
        //         disabled
        //         style={style}
        //     />
        // </>
    );
}