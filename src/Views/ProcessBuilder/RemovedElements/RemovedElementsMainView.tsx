import { useDraggable } from "@dnd-kit/core";
import { Box, TextField } from "@mui/material";
import { IFormField } from "../../../Redux/Entities/ProcessManagerEntities";
import { CSS } from "@dnd-kit/utilities";



interface IRemovedFormFieldProps {
   removedFieldList: IFormField[] 
}

export default function RemovedElementsView(props: IRemovedFormFieldProps) {

    const {removedFieldList} = props



    return (
        <Box border='3px dotted white'>
            {removedFieldList.map(field => <RemovedElement curField={field} key={field.field_id}/>)}
        </Box>
    )

}



interface IRemovedElement {
    curField: IFormField
}

function RemovedElement({curField}: IRemovedElement) {

    const {attributes, listeners, setNodeRef, transform} = useDraggable({
        id: "RemovedField_" + curField.field_id,
        data: curField
    })

    const style = {
        transform: CSS.Translate.toString(transform)
    }

    return (
        <div
            ref={setNodeRef}
            {...listeners}
            {...attributes}
            style={style}
        >
            <TextField 
                label={curField.field_id}
            />

        </div>
    )



}