import { useDraggable } from "@dnd-kit/core"
import { CSS } from "@dnd-kit/utilities"
import { FormControlLabel } from "@mui/material"
import { v4 as uuidv4 } from 'uuid'
import { createNewField, FieldTypes } from "../../../../Redux/Entities/ProcessManagerEntities"
import { GetFieldIcon } from "../../ProcessBuilderHelper/IconChooser"
import { IDragNDropActiveData } from "../../ProcessBuilderContext/ProcessBuilderUtils"
import { useTranslation } from "react-i18next"


interface IBuilderFieldProps {
    dragFunction?: ReturnType<typeof useDraggable>
    labelText?: string
}

export default function BuilderFormField(props: IBuilderFieldProps) {

    const { t } = useTranslation();
    const {attributes, listeners, setNodeRef, transform} = props.dragFunction ?? useDraggable({
        id: "NewField_Form",
        data: {
            curField: {
                ...createNewField(FieldTypes.Form),
                field_name: "Builder_form_field_" + uuidv4(),
            },
        } as IDragNDropActiveData,
    })

    const style = {
        transform: CSS.Translate.toString(transform),
    }
        return (
            <FormControlLabel
                control={<GetFieldIcon fieldType={FieldTypes.Form} />}
                ref={setNodeRef}
                {...listeners}
                {...attributes}
                style={style}
                label={props.labelText ?? t("builder.fieldTypes.form.label")}
            />
        )
}