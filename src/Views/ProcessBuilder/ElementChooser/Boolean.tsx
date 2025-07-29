import { useDraggable } from "@dnd-kit/core";
import { CSS } from "@dnd-kit/utilities";
import { FormControlLabel, Switch, TextField } from "@mui/material";
import { createNewField, IFormField } from "../../../Redux/Entities/ProcessManagerEntities";
import { IActiveData } from "../ProcessBuilderMainView";



export default function BooleanField() {



    const {attributes, listeners, setNodeRef, transform} = useDraggable({
        id: "NewBoolField",
        data: {
            modalBodyData: createNewField('bool'),
            modalBodyCallback: NewBoolFieldInfos,
        } as IActiveData ,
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




function NewBoolFieldInfos(fieldData: IFormField) {




    return (
        <div>
            <TextField
                label="Lable Name"
                onChange={(newValue) => fieldData.field_label = newValue.currentTarget.value}
            />
        </div>
    );
}