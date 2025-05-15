import { useEffect, useState } from "react"
import { validateField } from "./FlexibleTypeFields"
import { IFormField } from "../../../Redux/Entities/ProcessManagerEntities"
import { slotPropsBuilder, slotPropsChoices } from "../../../Redux/Styling/SlotProps"
import { TextField } from "@mui/material"


interface IDateFieldProps{
    field: IFormField
    updateFieldValue: (field: IFormField, value: string) => void
}

export default function DateField(props: IDateFieldProps) {
    const {field, updateFieldValue} = props

    console.log(field);
    

    const [validField, setValidField] = useState(true)
        useEffect(() => {
            setValidField(!Boolean(validateField(field)))
        }, [field.field_value])

        // console.log(field);
        
        // prepare the input props depending on the options
        const slotProps = () => {
            let minDate = {}
            if (field.restriction_dateField_min_date) {
                if (field.restriction_dateField_min_date === 'today') {
                    minDate = {input: {inputProps: {min: new Date().toLocaleDateString('en-CA')}}}
                } else {
                    minDate = {input: {inputProps: {min: field.restriction_dateField_min_date}}}
                }
            }
            return slotPropsBuilder([slotPropsChoices.shrinkLable, minDate])
        }
        console.log(slotProps());
        
        
        return (
            <>
                <TextField
                    type="date"
                    label={field.field_name}
                    fullWidth
                    value={field.field_value ?? ""}
                    required={field.field_mandatory}
                    error={!validField}
                    onChange={(e) => {
                        updateFieldValue(field, e.target.value)
                    }}
                    slotProps={slotProps()}
                    />
            </>
        )
    
}