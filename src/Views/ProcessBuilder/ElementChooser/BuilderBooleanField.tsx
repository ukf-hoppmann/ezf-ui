import { useDraggable } from "@dnd-kit/core";
import { CSS } from "@dnd-kit/utilities";
import { ToggleOff } from "@mui/icons-material";
import { FormControlLabel } from "@mui/material";
import { v4 as uuidv4 } from 'uuid';
import { createNewField } from "../../../Redux/Entities/ProcessManagerEntities";
import { IActiveData } from "../ProcessBuilderMainView";
import { NewFieldBaseChoices } from "./ModalChoices";


// interface IBooleanFieldProps {
//     curProcess: IProcess
//     curForm: IForm
// }

// export default function BooleanField({curProcess, curForm}: IBooleanFieldProps) {
export default function BuilderBooleanField() {
    
    const {attributes, listeners, setNodeRef, transform} = useDraggable({
        id: "NewField_Boolean",
        data: {
            modalBodyData: {...createNewField('bool'), field_name: uuidv4()},
            modalBodyCallback: NewFieldBaseChoices,
        } as IActiveData ,
    })

    const style = {
        transform: CSS.Translate.toString(transform),
    };

    
    return (
        <FormControlLabel
            control={<ToggleOff fontSize="large"/>}
            ref={setNodeRef}
            {...listeners}
            {...attributes}
            style={style}
            label={'Boolean field'}                
        />
    );
}