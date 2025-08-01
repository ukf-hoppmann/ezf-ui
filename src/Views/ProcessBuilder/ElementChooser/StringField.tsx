import { useDraggable } from "@dnd-kit/core";
import { createNewField, IForm, IFormField, IProcess } from "../../../Redux/Entities/ProcessManagerEntities";
import { CSS } from "@dnd-kit/utilities";
import { Grid2, TextField } from "@mui/material";
import { IActiveData } from "../ProcessBuilderMainView";
import { NewFieldBaseChoices } from "./BaseChoices";
import {v4 as uuidv4} from 'uuid'



interface IStringFieldProps {
    curProcess: IProcess
    curForm: IForm
}

export default function StringField({curProcess, curForm}: IStringFieldProps) {
    // Use useMemo to only create the field once per mount
    // const fieldData: IFormField = useMemo(() => createNewField('str'), []);

    const {attributes, listeners, setNodeRef, transform} = useDraggable({
        id: "NewStringField",
        data: {
            modalBodyData: {...createNewField('bool'), field_name: curProcess.process_name + "_" + curForm.form_name + "_bool_" + uuidv4()},
            modalBodyCallback: NewStringFieldInfos,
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
            
            {/* <Button
                variant="outlined"
                fullWidth
            >Add String Field</Button> */}
        </>
    );
}


function NewStringFieldInfos(fieldData: IFormField) {

    return (
        <Grid2 container spacing={2}>
            <NewFieldBaseChoices fieldData={fieldData} />

            <Grid2 size={12}>
                <TextField 
                    fullWidth
                />
            </Grid2>
            
            <Grid2 size={12}>
                <TextField
                    fullWidth
                />
            </Grid2>
        </Grid2>
    )
}