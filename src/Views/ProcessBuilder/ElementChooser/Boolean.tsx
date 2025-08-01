import { useDraggable } from "@dnd-kit/core";
import { CSS } from "@dnd-kit/utilities";
import { FormControlLabel, Stack, Switch, TextField } from "@mui/material";
import { createNewField, IForm, IFormField, IProcess } from "../../../Redux/Entities/ProcessManagerEntities";
import { IActiveData } from "../ProcessBuilderMainView";
import { NewFieldBaseChoices } from "./BaseChoices";
import { v4 as uuidv4 } from 'uuid';


interface IBooleanFieldProps {
    curProcess: IProcess
    curForm: IForm
}

export default function BooleanField({curProcess, curForm}: IBooleanFieldProps) {


    
    const {attributes, listeners, setNodeRef, transform} = useDraggable({
        id: "NewBoolField",
        data: {
            // modalBodyData: createNewField('bool'),
            modalBodyData: {...createNewField('bool'), field_name: curProcess.process_name + "_" + curForm.form_name + "_bool_" + uuidv4()},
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
        <Stack spacing={2}>
            <NewFieldBaseChoices fieldData={fieldData} />

            <TextField 
            
            />

            <TextField 
            
            />
        </Stack>
    );
}