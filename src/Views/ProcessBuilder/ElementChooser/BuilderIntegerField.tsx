import { useDraggable } from "@dnd-kit/core";
import { CSS } from "@dnd-kit/utilities";
import { Numbers } from "@mui/icons-material";
import { FormControlLabel } from "@mui/material";
import { v4 as uuidv4 } from 'uuid';
import { createNewField } from "../../../Redux/Entities/ProcessManagerEntities";
import { IActiveData } from "../ProcessBuilderMainView";
import { NewFieldBaseChoices } from "./ModalChoices";



export default function BuilderIntegerField() {
    const {attributes, listeners, setNodeRef, transform} = useDraggable({
        id: "NewIntegerField",
        data: {
            modalBodyData: {...createNewField('integer'), field_name: uuidv4()},
            modalBodyCallback: NewFieldBaseChoices,
        } as IActiveData ,
    })

    const style = {
        transform: CSS.Translate.toString(transform),
    };


    return (
        <FormControlLabel
            control={<Numbers fontSize="large"/>}
            ref={setNodeRef}
            {...listeners}
            {...attributes}
            style={style}
            label={'Integer field'}                
        />
        // <>
        //     <TextField
        //         type="number"
        //         ref={setNodeRef}
        //         {...listeners}
        //         {...attributes}
        //         label="Integer field"
        //         variant="filled"
        //         fullWidth
        //         disabled
        //         style={style}
        //     />
        // </>
    );
}