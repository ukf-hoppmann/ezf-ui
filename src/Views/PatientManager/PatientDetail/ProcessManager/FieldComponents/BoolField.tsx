import { FormControlLabel, Switch } from "@mui/material"
import { IFormField } from "../../../../../Redux/Entities/ProcessManagerEntities"
import { UpdateFieldValueProps } from "./FlexibleTypeFields";


interface IFieldProps {
  field: IFormField;
  updateFieldValue: (props: UpdateFieldValueProps) => void;
  persistField: (field: IFormField) => void;
}



export default function BoolField(props: IFieldProps) {
    const {field, updateFieldValue, persistField} = props

    console.log("Field", field);
    

    return (
        <FormControlLabel
            label={field.field_label}
            control={<Switch
                checked={field.field_value === true}
                onChange={(e) => {
                    updateFieldValue({ field, newValue: e.target.checked, persistField });
                }}
            />}
            
        />
    )
}