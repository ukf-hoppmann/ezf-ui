import { TextField } from '@mui/material';
import { useEffect, useState } from 'react';
import { FieldOptionTypes, IFormField } from '../../../../../Redux/Entities/ProcessManagerEntities';
import {
    slotPropsBuilder,
    slotPropsChoices,
} from '../../../../../Redux/Styling/SlotProps';
import { UpdateFieldValueProps } from './FlexibleTypeFields';
import { validateField } from '../Utils/validateEntries';

interface IFieldProps {
	field: IFormField;
	updateFieldValue: (props: UpdateFieldValueProps) => void;
	persistField: (field: IFormField) => void;
}



export default function StringField(props: IFieldProps) {
	const { field, updateFieldValue, persistField } = props;
	const [validField, setValidField] = useState(true);
	const isMandatory =
		field.field_options?.some(
			(option) =>
				option.option === FieldOptionTypes.RequiredField &&
				option.active === true,
		) ?? false;
	useEffect(() => {
		setValidField(validateField(field).isValid);
	}, [field.field_value]);

	const seleniumId = `seleniumId-${field.field_type}-${field.field_name.replace(/\s/g, "-")}`;

  
	// console.log("String label", field.field_label);
    // console.log("String extension", field.field_extensions);


	return (
		<TextField
			label={field.field_label}
			slotProps={slotPropsBuilder([
				slotPropsChoices.shrinkLable(),
				slotPropsChoices.addSeleniumId(seleniumId),
			])}
			fullWidth
			value={field.field_value ?? ""}
			required={isMandatory}
			error={!validField}
			multiline
			onChange={(e) => {
				if (e.target.value === "") {
					updateFieldValue({ field, newValue: null, persistField });
				} else {
					updateFieldValue({
						field,
						newValue: e.target.value,
						persistField,
					});
				}
			}}
		/>
	);
}
