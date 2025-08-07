import { useDraggable } from "@dnd-kit/core";
import { CSS } from "@dnd-kit/utilities";
import { Schedule } from "@mui/icons-material";
import { FormControlLabel } from "@mui/material";
import { v4 as uuidv4 } from 'uuid';
import { createNewField } from "../../../Redux/Entities/ProcessManagerEntities";
import { IActiveData } from "../ProcessBuilderMainView";
import { NewFieldBaseChoices } from "./ModalChoices";



export default function BuidlerDateTimeField() {
    const {attributes, listeners, setNodeRef, transform} = useDraggable({
        id: "NewField_DateTime",
        data: {
            modalBodyData: {...createNewField('datetime'), field_name: uuidv4()},
            modalBodyCallback: NewFieldBaseChoices,
        } as IActiveData ,
    })

    const style = {
        transform: CSS.Translate.toString(transform),
    };


    return (

        <FormControlLabel
            control={<Schedule fontSize="large"/>}
            ref={setNodeRef}
            {...listeners}
            {...attributes}
            style={style}
            label={'Date time field'}                
        />
        // <>
        //     <TextField
        //         type="datetime-local"
        //         ref={setNodeRef}
        //         {...listeners}
        //         {...attributes}
        //         label="Date time field"
        //         variant="filled"
        //         fullWidth
        //         disabled
        //         style={style}
        //     />
        // </>
    );
}