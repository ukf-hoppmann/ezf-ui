import { useEffect, useState } from "react"
import { IFormField } from "../../../../../Redux/Entities/ProcessManagerEntities"
import { validateField } from "./FlexibleTypeFields"
import { TextField } from "@mui/material"
import { slotPropsBuilder, slotPropsChoices } from "../../../../../Redux/Styling/SlotProps"

interface IFieldProps{
    field: IFormField
    updateFieldValue: (field: IFormField, value: number | string) => void
}

export default function FloatField(props: IFieldProps) {
    const {field, updateFieldValue} = props

    const [validField, setValidField] = useState(true)
    useEffect(() => {
        setValidField(!Boolean(validateField(field)))
    }, [field.field_value])
    return (
            <TextField
                type="number"
                label={field.field_name}
                slotProps={slotPropsBuilder([slotPropsChoices.shrinkLable()])}
                value={field.field_value ?? ""}
                fullWidth
                required={field.field_mandatory}
                error={!validField}
                onChange={(e) => {
                    let parsVal = parseFloat(e.target.value)
                    updateFieldValue(field, isNaN(parsVal) ? "" : parsVal)
                }}
            />
    )
}