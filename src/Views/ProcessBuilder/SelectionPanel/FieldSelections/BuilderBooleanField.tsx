import { useDraggable } from "@dnd-kit/core";
import { CSS } from "@dnd-kit/utilities";
import { FormControlLabel } from "@mui/material";
import { v4 as uuidv4 } from 'uuid';
import { createNewField } from "../../../../Redux/Entities/ProcessManagerEntities";
import { GetFieldIcon } from "../../ProcessBuilderHelper/IconChooser";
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
            control={<GetFieldIcon fieldType={"bool"} />}
            ref={setNodeRef}
            {...listeners}
            {...attributes}
            style={style}
            label={props.lableText ?? 'Boolean field'}                
        />
    );
}