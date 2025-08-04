import { useDraggable } from "@dnd-kit/core";
import { CSS } from "@dnd-kit/utilities";
import { TextField } from "@mui/material";
import { v4 as uuidv4 } from 'uuid';
import { createNewField, IForm, IProcess } from "../../../Redux/Entities/ProcessManagerEntities";
import { IActiveData } from "../ProcessBuilderMainView";
import { NewFieldBaseChoices } from "./ModalChoices";



interface IStringFieldProps {
    curProcess: IProcess
    curForm: IForm
}

export default function StringField({curProcess, curForm}: IStringFieldProps) {
    const {attributes, listeners, setNodeRef, transform} = useDraggable({
        id: "NewStringField",
        data: {
            modalBodyData: {...createNewField('str'), field_name: curProcess.process_name + "_" + curForm.form_name + "_bool_" + uuidv4()},
            modalBodyCallback: NewFieldBaseChoices,
        } as IActiveData ,
    })

    const style = {
        transform: CSS.Translate.toString(transform),
    };


    return (
        <>
            <TextField
                ref={setNodeRef}
                {...listeners}
                {...attributes}
                label="String field"
                variant="filled"
                fullWidth
                disabled
                style={style}
            />
        </>
    );
}