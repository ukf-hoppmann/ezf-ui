import { useDraggable } from "@dnd-kit/core";
import { CSS } from "@dnd-kit/utilities";
import { FormControlLabel, Switch, TextField } from "@mui/material";
import { createNewField } from "../../../Redux/Entities/ProcessManagerEntities";



export default function BooleanField() {
    const {attributes, listeners, setNodeRef, transform} = useDraggable({
        id: "NewBoolField",
        data: {
            newFieldCallback: createNewField('bool'),
            modalBodyCallback: NewBoolFieldInfos(),
            retunData: 
        } ,
    })

    const style = {
        transform: CSS.Translate.toString(transform),
    };

    
    return (
        <>
            <FormControlLabel
                control={<Switch />}
                ref={setNodeRef}
                {...listeners}
                {...attributes}
                style={style}
                label={'Boolean field'}                
            />
        </>
    );
}




function NewBoolFieldInfos() {
    return (
        <div>
            <TextField
                label="Lable Name"
                onChange={(newValue) => console.log(newValue.currentTarget.value)
                }
            />
        </div>
    );
}