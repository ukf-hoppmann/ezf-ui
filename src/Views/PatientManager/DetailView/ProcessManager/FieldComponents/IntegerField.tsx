import { TextField } from "@mui/material";
import { useEffect, useState } from "react";
import { IFormField } from "../../../../../Redux/Entities/ProcessManagerEntities";
import { UpdateFieldValueProps } from "./FlexibleTypeFields";
import {
	slotPropsBuilder,
	slotPropsChoices,
} from "../../../../../Redux/Styling/SlotProps";
import { validateField } from "../Utils/validateEntries";

interface IFieldProps {
	field: IFormField;
	updateFieldValue: (props: UpdateFieldValueProps) => void;
	persistField: (field: IFormField) => void;
}

export default function IntegerField(props: IFieldProps) {
	const { field, updateFieldValue, persistField } = props;

	const [validField, setValidField] = useState(true);
	const isMandatory =
		field.field_options?.some(
			(option) =>
				option.option === "requiredField" && option.value === "true",
		) ?? false;
		
	useEffect(() => {
		console.log(validateField(field));
		
		setValidField(validateField(field).isValid);
	}, [field.field_value]);

	return (
		<TextField
			type="number"
			label={field.field_label}
			value={field.field_value ?? ""}
			fullWidth
			error={!validField}
			required={isMandatory}
			slotProps={slotPropsBuilder([slotPropsChoices.shrinkLable])}
			onChange={(e) => {
				let parsVal = parseInt(e.target.value);
				updateFieldValue({
					field,
					newValue: isNaN(parsVal) ? null : parsVal,
					persistField,
				});
			}}
		/>
	);
}
