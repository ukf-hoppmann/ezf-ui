import { useDraggable } from "@dnd-kit/core";
import { CSS } from "@dnd-kit/utilities";
import { CalendarToday } from "@mui/icons-material";
import { FormControlLabel } from "@mui/material";
import { v4 as uuidv4 } from 'uuid';
import { createNewField } from "../../../Redux/Entities/ProcessManagerEntities";
import { IActiveData } from "../ProcessBuilderMainView";
import { NewFieldBaseChoices } from "./ModalChoices";


export default function BuilderDateField() {
    
    const {attributes, listeners, setNodeRef, transform} = useDraggable({
        id: "NewField_Date",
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
            control={<CalendarToday fontSize="large"/>}
            ref={setNodeRef}
            {...listeners}
            {...attributes}
            style={style}
            label={'Date field'}                
        />
        // <>
        //     <TextField
        //         type="date"
        //         ref={setNodeRef}
        //         {...listeners}
        //         {...attributes}
        //         label="Date field"
        //         variant="filled"
        //         fullWidth
        //         disabled
        //         style={style}
        //     />
        // </>
    );
}