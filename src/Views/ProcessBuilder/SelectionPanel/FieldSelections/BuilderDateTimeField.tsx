import { useDraggable } from "@dnd-kit/core";
import { CSS } from "@dnd-kit/utilities";
import { FormControlLabel } from "@mui/material";
import { v4 as uuidv4 } from 'uuid';
import { createNewField } from "../../../../Redux/Entities/ProcessManagerEntities";
import { GetFieldIcon } from "../../ProcessBuilderHelper/IconChooser";
import { IDragNDropActiveData } from "../../ProcessBuilderMainView";



interface IBuilderFieldProps {
    dragFunction?: ReturnType<typeof useDraggable>
    lableText?: string
}


export default function BuidlerDateTimeField(props: IBuilderFieldProps) {
    
    const {attributes, listeners, setNodeRef, transform} = props.dragFunction ?? 
    useDraggable({
        id: "NewField_DateTime",
        data: {
            curField: {...createNewField('datetime'), field_name: "Builder_date_time_field_" + uuidv4()},
        } as IDragNDropActiveData ,
    })

    const style = {
        transform: CSS.Translate.toString(transform),
    };


    return (

        <FormControlLabel
            control={<GetFieldIcon fieldType={"datetime"} />}
            ref={setNodeRef}
            {...listeners}
            {...attributes}
            style={style}
            label={props.lableText ?? 'Date time'}                
        />
    );
}