import { FormControlLabel, Switch } from "@mui/material"
import { IFormField } from "../../../Redux/Entities/ProcessManagerEntities"


interface IBoolFieldProps{
    field: IFormField
    updateFieldValue: (field: IFormField, value: boolean) => void
}

export default function BoolField(props: IBoolFieldProps) {
    const {field, updateFieldValue} = props
    return (
        <FormControlLabel
            label={field.field_name}
            control={<Switch
                checked={field.field_value === true}
                onChange={(e) => {
                    updateFieldValue(field, e.target.checked)
                }}
            />}
            
        />
    )
}