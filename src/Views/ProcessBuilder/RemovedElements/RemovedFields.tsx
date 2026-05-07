import { useDraggable } from "@dnd-kit/core";
import { IFormField, IProcess } from "../../../Redux/Entities/ProcessManagerEntities";
import BuilderBooleanField from "../SelectionPanel/FieldSelections/BuilderBooleanField";
import BuilderDateField from "../SelectionPanel/FieldSelections/BuilderDateField";
import BuidlerDateTimeField from "../SelectionPanel/FieldSelections/BuilderDateTimeField";
import BuilderEnumField from "../SelectionPanel/FieldSelections/BuilderEnumField";
import BuilderFloatField from "../SelectionPanel/FieldSelections/BuilderFloatField";
import BuilderIntegerField from "../SelectionPanel/FieldSelections/BuilderIntegerField";
import BuilderStringField from "../SelectionPanel/FieldSelections/BuilderStringField";
import BuilderFormField from "../SelectionPanel/FieldSelections/BuilderFormField";

interface IRemovedFormFieldProps {
    curProcess: IProcess
}

export default function RemovedFields({ curProcess }: IRemovedFormFieldProps) {
    
    return (
        <>
            {curProcess.forms?.map(form => 
                form.form_fields?.map(curField => 
                    (curField.active === false ) ? <RemovedElement curField={curField} key={curField.field_id} /> : null
                )
            )}
        </>
    );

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
                <BuilderStringField dragFunction={drag} labelText={curField.field_label}/>
            )
            break
        case "integer":
            return(
                <BuilderIntegerField dragFunction={drag} labelText={curField.field_label}/>
            )
            break

        case "float":
            return(
                <BuilderFloatField dragFunction={drag} labelText={curField.field_label}/>
            )
            break

        case "date":
            return(
                <BuilderDateField dragFunction={drag} labelText={curField.field_label}/>
            )
            break

        case "datetime":
            return(
                <BuidlerDateTimeField dragFunction={drag} labelText={curField.field_label}/>
            )
            break

        case "enum":
            return(
                <BuilderEnumField dragFunction={drag} labelText={curField.field_label}/>
            )
            break

        case "bool":
            return(
                <BuilderBooleanField dragFunction={drag} labelText={curField.field_label}/>
            )
            break

        case "form":
            return(
                <BuilderFormField dragFunction={drag} labelText={curField.field_label}/>
            )

        case "fieldList":
            return(
                null
            )
            break
    }
}