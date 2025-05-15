import { useEffect, useState } from "react"
import { IFormField } from "../../../Redux/Entities/ProcessManagerEntities"
import { validateField } from "./FlexibleTypeFields"
import { TextField } from "@mui/material"


interface IIntegerFieldProps{
    field: IFormField
    updateFieldValue: (field: IFormField, value: number | string) => void
}

export default function IntegerField(props: IIntegerFieldProps) {
    const {field, updateFieldValue} = props

    const [validField, setValidField] = useState(true)
                useEffect(() => {
                    setValidField(!Boolean(validateField(field)))
                }, [field.field_value])
    
                return (
                        <TextField
                            type="number"
                            label={field.field_name}
                            value={field.field_value ?? ""}
                            fullWidth
                            error={!validField}
                            required={field.field_mandatory}
                            onChange={(e) => {
                                let parsVal = parseInt(e.target.value)
                                updateFieldValue(field, isNaN(parsVal) ? "" : parsVal)
                            }}
                        />
                )

}

