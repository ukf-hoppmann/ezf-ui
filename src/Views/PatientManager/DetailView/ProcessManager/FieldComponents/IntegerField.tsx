import { TextField } from "@mui/material";
import { useEffect, useState } from "react";
import { FieldOptionTypes, IForm, IFormField } from "../../../../../Redux/Entities/ProcessManagerEntities";
import { UpdateFieldValueProps } from "./FlexibleTypeFields";
import {
	slotPropsBuilder,
	slotPropsChoices,
} from "../../../../../Redux/Styling/SlotProps";
import { validateField } from "../Utils/validateEntries";
import { useHandleOnFocus } from "./FieldComponentsHelper";

interface IFieldProps {
	field: IFormField;
	parentForm: IForm | null
	updateFieldValue: (props: UpdateFieldValueProps) => void;
	persistField: (field: IFormField, setIsPersisted: boolean) => void;
}

export default function IntegerField(props: IFieldProps) {
	const { field, updateFieldValue, persistField, parentForm } = props;
	const {fetchUniqueFieldValue} = useHandleOnFocus()

	const [validField, setValidField] = useState(true);
	const isMandatory =
		field.field_options?.some(
			(option) =>
				option.option === FieldOptionTypes.RequiredField && option.active === true,
		) ?? false;
		
	useEffect(() => {
		setValidField(validateField(field).isValid);
	}, [field.field_value]);

	const seleniumId = `seleniumId-${field.field_type}-${field.field_name.replace(/\s/g, "-")}`;


	const onChange = (e: React.ChangeEvent<HTMLInputElement>) => {
		const rawValue = e.target.value;

		if (rawValue === "") {
			updateFieldValue({ field, newValue: null, persistField });
			return;
		}

		if (!/^-?\d+$/.test(rawValue)) return;

		updateFieldValue({
			field,
			newValue: Number(rawValue),
			persistField,
		});
	
	}



	return (
		<TextField
			type="number"
			label={field.field_label}
			value={field.field_value ?? ""}
			fullWidth
			error={!validField}
			required={isMandatory}
			slotProps={slotPropsBuilder([
				slotPropsChoices.shrinkLable,
				slotPropsChoices.addSeleniumId(seleniumId),
			])}
			onFocus={() => {
				fetchUniqueFieldValue({ field, parentForm, persistField });
			}}
			onChange={onChange}
		/>
	);
}
