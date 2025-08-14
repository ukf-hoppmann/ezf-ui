import { useDraggable } from "@dnd-kit/core";
import { CSS } from "@dnd-kit/utilities";
import { ToggleOff } from "@mui/icons-material";
import { FormControlLabel } from "@mui/material";
import { v4 as uuidv4 } from 'uuid';
import { createNewField } from "../../../../Redux/Entities/ProcessManagerEntities";
import { IActiveData } from "../../ProcessBuilderMainView";
import { NewFieldBaseChoices } from "./ModalChoices";

interface IBuilderFieldProps {
    dragFunction?: ReturnType<typeof useDraggable>
    lableText?: string
}

export default function BuilderBooleanField(props: IBuilderFieldProps) {
    
    const {attributes, listeners, setNodeRef, transform} = props.dragFunction ?? useDraggable({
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
            label={props.lableText ?? 'Boolean field'}                
        />
    );
}