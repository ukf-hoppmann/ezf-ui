import { useEffect, useState } from "react"
import { FieldOptionTypes, IForm, IFormField } from "../../../../../Redux/Entities/ProcessManagerEntities"
import { UpdateFieldValueProps } from "./FlexibleTypeFields"
import { TextField } from "@mui/material"
import { slotPropsBuilder, slotPropsChoices } from "../../../../../Redux/Styling/SlotProps"
import { validateField } from "../Utils/validateEntries"
import { useHandleOnFocus } from "./FieldComponentsHelper"

interface IFieldProps {
  field: IFormField;
  parentForm: IForm | null
  updateFieldValue: (props: UpdateFieldValueProps) => void;
  persistField: (field: IFormField, setIsPersisted: boolean) => void;
}



export default function FloatField(props: IFieldProps) {
    const {field, updateFieldValue, persistField, parentForm } = props
    
    const [validField, setValidField] = useState(true)
    const isMandatory = field.field_options?.some(option => option.option === FieldOptionTypes.RequiredField && option.active === true) ?? false
    const {fetchUniqueFieldValue} = useHandleOnFocus()


    useEffect(() => {
        setValidField(validateField(field).isValid);
    }, [field.field_value])

    // Add seleniumId for testing purposes
    const seleniumId = `seleniumId-${field.field_type}-${field.field_name.replace(/\s/g, '-')}`;
    
    const onChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const rawValue = e.target.value;
        console.log(e.target.value);

		if (rawValue === "") {
            console.log("WHOOP WHOOP");
            
			updateFieldValue({ field, newValue: null, persistField });
			return;
		}

        
		if (!/^-?(?:\d+\.?\d*|\.\d+)$/.test(rawValue)) return;

        console.log("HO");

		updateFieldValue({
			field,
			newValue: Number(rawValue),
			persistField,
		});
	};


    return (
            <TextField
                type="number"
                label={field.field_label}
                slotProps={slotPropsBuilder([slotPropsChoices.shrinkLable(), slotPropsChoices.addSeleniumId(seleniumId)])}
                value={field.field_value ?? ""}
                fullWidth
                required={isMandatory}
                error={!validField}

                onFocus={() => {
                    fetchUniqueFieldValue({ field, parentForm, persistField });
                }}

                onChange={onChange}
            />
    )
}