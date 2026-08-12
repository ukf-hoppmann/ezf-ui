import { MenuItem, TextField } from "@mui/material";
import { IFormField } from "../../../../../Redux/Entities/ProcessManagerEntities";
import { slotPropsBuilder, slotPropsChoices } from "../../../../../Redux/Styling/SlotProps";
import { UpdateFieldValueProps } from "./FlexibleTypeFields";
import { useTranslation } from "react-i18next";


interface IFieldProps {
  field: IFormField;
  updateFieldValue: (props: UpdateFieldValueProps) => void;
  persistField: (field: IFormField, setIsPersisted: boolean) => void;
}



export default function BoolField(props: IFieldProps) {
    const {field, updateFieldValue, persistField} = props
	const {t} = useTranslation()

    const seleniumId = `seleniumId-${field.field_type}-${field.field_name.replace(/\s/g, '-')}`;


    const radioState = () => {
        switch (field.field_value) {
            case true:
                return "true"
            case false:
                return "false"
            default:
                return ""
        }
    }



    return (
		<TextField
			slotProps={slotPropsBuilder([slotPropsChoices.shrinkLable(), slotPropsChoices.addSeleniumIdSelect(seleniumId)])}
			label={field.field_label}
			fullWidth
			select
			onChange={(e) => {
				let newValue: boolean | null = null;
				switch (e.target.value) {
					case "true":
						newValue = true;
						break;
					case "false":
						newValue = false;
						break;
				}
				updateFieldValue({ field, newValue, persistField });
			}}
			value={radioState()}
		>
			<MenuItem value={""} key="null" children={"No Selection"} />
			<MenuItem value={"true"} key="true" children={t('common.buttons.yes').toUpperCase()} />
			<MenuItem value={"false"} key="false" children={t('common.buttons.no').toUpperCase()} />
		</TextField>
	);
}

