import { useDraggable } from "@dnd-kit/core";
import { CSS } from "@dnd-kit/utilities";
import { Rule } from "@mui/icons-material";
import { FormControlLabel } from "@mui/material";
import { v4 as uuidv4 } from 'uuid';
import { createNewField } from "../../../../Redux/Entities/ProcessManagerEntities";
import { IActiveData } from "../../ProcessBuilderMainView";
import { NewEnumFieldChoice } from "./ModalChoices";


interface IBuilderFieldProps {
    dragFunction?: ReturnType<typeof useDraggable>
    lableText?: string
}



export default function BuilderEnumField(props: IBuilderFieldProps) {
    
    const {attributes, listeners, setNodeRef, transform} = props.dragFunction ?? 
    useDraggable({
        id: "NewField_Enum",
        data: {
            modalBodyData: {...createNewField('enum'), field_name: uuidv4()},
            modalBodyCallback: NewEnumFieldChoice,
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
            label={props.lableText ?? 'Enum field'}                
        />
    );
}