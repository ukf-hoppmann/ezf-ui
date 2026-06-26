import { FormControlLabel, Switch } from "@mui/material";
import { IFormField } from "../../../../../Redux/Entities/ProcessManagerEntities";
import { slotPropsBuilder, slotPropsChoices } from "../../../../../Redux/Styling/SlotProps";
import { UpdateFieldValueProps } from "./FlexibleTypeFields";


interface IFieldProps {
  field: IFormField;
  updateFieldValue: (props: UpdateFieldValueProps) => void;
  persistField: (field: IFormField, setIsPersisted: boolean) => void;
}



export default function BoolField(props: IFieldProps) {
    const {field, updateFieldValue, persistField} = props

    const seleniumId = `seleniumId-${field.field_type}-${field.field_name.replace(/\s/g, '-')}`;

    return (
        <FormControlLabel
            label={field.field_label}
            control={
                <Switch
                    slotProps={slotPropsBuilder([slotPropsChoices.addSeleniumIdToinput(seleniumId)])}
                    checked={field.field_value === true}
                    onChange={(e) => {
                        updateFieldValue({ field, newValue: e.target.checked, persistField });
                    }}
                />}
            
        />
    )
}

