import { TextField } from "@mui/material";
import { useEffect, useState } from "react";
import { FieldOptionTypes, IFormField } from "../../../../../Redux/Entities/ProcessManagerEntities";
import { UpdateFieldValueProps } from "./FlexibleTypeFields";
import {
	slotPropsBuilder,
	slotPropsChoices,
} from "../../../../../Redux/Styling/SlotProps";
import { validateField } from "../Utils/validateEntries";

interface IFieldProps {
	field: IFormField;
	updateFieldValue: (props: UpdateFieldValueProps) => void;
	persistField: (field: IFormField, setIsPersisted: boolean) => void;
}

export default function IntegerField(props: IFieldProps) {
	const { field, updateFieldValue, persistField } = props;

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
