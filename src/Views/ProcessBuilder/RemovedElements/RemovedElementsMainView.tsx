import { useDraggable } from "@dnd-kit/core";
import { Delete } from "@mui/icons-material";
import { Divider, FormControlLabel, Stack } from "@mui/material";
import { IForm, IFormField } from "../../../Redux/Entities/ProcessManagerEntities";
import BuilderStringField from "../SelectionPanel/ElementChooser/BuilderStringField";
import BuilderIntegerField from "../SelectionPanel/ElementChooser/BuilderIntegerField";
import BuilderFloatField from "../SelectionPanel/ElementChooser/BuilderFloatField";
import BuilderDateField from "../SelectionPanel/ElementChooser/BuilderDateField";
import BuidlerDateTimeField from "../SelectionPanel/ElementChooser/BuilderDateTimeField";
import BuilderEnumField from "../SelectionPanel/ElementChooser/BuilderEnumField";
import BuilderBooleanField from "../SelectionPanel/ElementChooser/BuilderBooleanField";



interface IRemovedFormFieldProps {
    curForm: IForm
}

export default function RemovedElementsView(props: IRemovedFormFieldProps) {
    const {curForm} = props
    return (
        <Stack alignContent={'center'} justifyContent={'center'} spacing={1}>
            <FormControlLabel 
                control={<Delete />}
                label="Removed elements"
            />
            <Divider />

            {curForm.form_fields?.map(curField => 
                curField.active ? null : <RemovedElement curField={curField} key={curField.field_id} />
            )}
        </Stack>
    )

}



interface IRemovedElement {
    curField: IFormField
}

function RemovedElement({curField}: IRemovedElement) {

    const drag = useDraggable({
        id: "RemovedField_" + curField.field_id,
        data: curField
    })

    switch (curField.field_type) {
        case "str":
            return(
                <BuilderStringField dragFunction={drag} lableText={curField.field_label}/>
            )
            break
        case "integer":
            return(
                <BuilderIntegerField dragFunction={drag} lableText={curField.field_label}/>
            )
            break

        case "float":
            return(
                <BuilderFloatField dragFunction={drag} lableText={curField.field_label}/>
            )
            break

        case "date":
            return(
                <BuilderDateField dragFunction={drag} lableText={curField.field_label}/>
            )
            break

        case "datetime":
            return(
                <BuidlerDateTimeField dragFunction={drag} lableText={curField.field_label}/>
            )
            break

        case "enum":
            return(
                <BuilderEnumField dragFunction={drag} lableText={curField.field_label}/>
            )
            break

        case "bool":
            return(
                <BuilderBooleanField dragFunction={drag} lableText={curField.field_label}/>
            )
            break

        case "fieldList":
            return(
                null
            )
            break

    }








}