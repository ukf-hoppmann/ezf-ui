import { useDraggable } from "@dnd-kit/core";
import { CSS } from "@dnd-kit/utilities";
import { Numbers } from "@mui/icons-material";
import { FormControlLabel } from "@mui/material";
import { v4 as uuidv4 } from 'uuid';
import { createNewField } from "../../../../Redux/Entities/ProcessManagerEntities";
import { IActiveData } from "../../ProcessBuilderMainView";
import { NewFieldBaseChoices } from "./ModalChoices";



interface IBuilderFieldProps {
    dragFunction?: ReturnType<typeof useDraggable>
    lableText?: string
}


export default function BuilderIntegerField(props: IBuilderFieldProps) {

    const {attributes, listeners, setNodeRef, transform} = props.dragFunction ?? useDraggable({
        id: "NewField_Integer",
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
            label={props.lableText ?? 'Integer field'}                
        />
    );
}