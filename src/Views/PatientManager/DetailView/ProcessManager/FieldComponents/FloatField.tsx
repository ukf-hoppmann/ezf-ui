import { useEffect, useState } from "react"
import { FieldOptionTypes, IFormField } from "../../../../../Redux/Entities/ProcessManagerEntities"
import { UpdateFieldValueProps } from "./FlexibleTypeFields"
import { TextField } from "@mui/material"
import { slotPropsBuilder, slotPropsChoices } from "../../../../../Redux/Styling/SlotProps"
import { validateField } from "../Utils/validateEntries"

interface IFieldProps {
  field: IFormField;
  updateFieldValue: (props: UpdateFieldValueProps) => void;
  persistField: (field: IFormField) => void;
}



export default function FloatField(props: IFieldProps) {
    const {field, updateFieldValue, persistField} = props

    const [validField, setValidField] = useState(true)
    const isMandatory = field.field_options?.some(option => option.option === FieldOptionTypes.RequiredField && option.value === "true") ?? false
    useEffect(() => {
        setValidField(validateField(field).isValid);
    }, [field.field_value])

    // Add seleniumId for testing purposes
    const seleniumId = `seleniumId-${field.field_type}-${field.field_name.replace(/\s/g, '-')}`;
    
    return (
            <TextField
                type="number"
                label={field.field_label}
                slotProps={slotPropsBuilder([slotPropsChoices.shrinkLable(), slotPropsChoices.addSeleniumId(seleniumId)])}
                value={field.field_value ?? ""}
                fullWidth
                required={isMandatory}
                error={!validField}
                onChange={(e) => {
                    let parsVal = parseFloat(e.target.value)
                    updateFieldValue({ field, newValue: isNaN(parsVal) ? null : parsVal, persistField })
                }}
            />
    )
}