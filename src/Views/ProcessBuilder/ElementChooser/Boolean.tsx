import { useDraggable } from "@dnd-kit/core";
import { createNewField } from "../../../Redux/Entities/ProcessManagerEntities";
import { CSS } from "@dnd-kit/utilities";
import { FormControlLabel, Switch, TextField } from "@mui/material";



export default function BooleanField() {
    // Use useMemo to only create the field once per mount
    // const fieldData: IFormField = useMemo(() => createNewField('str'), []);

    const {attributes, listeners, setNodeRef, transform} = useDraggable({
        id: "NewBoolField",
        data: createNewField('bool'),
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
                // label={<TextField 
                //     variant="outlined"
                //     size="small"
                //     placeholder="Boolean field"
                // />}
            />
            {/* <TextField
                ref={setNodeRef}
                {...listeners}
                {...attributes}
                style={style}
                label="Boolean field"
                variant="filled"
                fullWidth
                disabled
                // onChange={handleInputChange} // Add your input change handler here
            /> */}
            
            {/* <Button
                variant="outlined"
                fullWidth
            >Add String Field</Button> */}
        </>
    );
}