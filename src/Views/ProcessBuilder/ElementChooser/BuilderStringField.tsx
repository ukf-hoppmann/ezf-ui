import { useDraggable } from "@dnd-kit/core";
import { CSS } from "@dnd-kit/utilities";
import { TextFields } from "@mui/icons-material";
import { FormControlLabel } from "@mui/material";
import { v4 as uuidv4 } from 'uuid';
import { createNewField } from "../../../Redux/Entities/ProcessManagerEntities";
import { IActiveData } from "../ProcessBuilderMainView";
import { NewFieldBaseChoices } from "./ModalChoices";



export default function BuilderStringField() {
    const {attributes, listeners, setNodeRef, transform} = useDraggable({
        id: "NewStringField",
        data: {
            modalBodyData: {...createNewField('str'), field_name: uuidv4()},
            modalBodyCallback: NewFieldBaseChoices,
        } as IActiveData ,
    })

    const style = {
        transform: CSS.Translate.toString(transform),
    };


    return (
        <FormControlLabel
            control={<TextFields fontSize="large"/>}
            ref={setNodeRef}
            {...listeners}
            {...attributes}
            style={style}
            label={'Text field'}                
        />
        // <>
        //     <TextField
        //         ref={setNodeRef}
        //         {...listeners}
        //         {...attributes}
        //         label="String field"
        //         variant="filled"
        //         fullWidth
        //         disabled
        //         style={style}
        //     />
        // </>
    );
}