import { TextField } from '@mui/material';
import { useEffect, useState } from 'react';
import { FieldOptionTypes, IForm, IFormField } from '../../../../../Redux/Entities/ProcessManagerEntities';
import {
	slotPropsBuilder,
	slotPropsChoices,
} from '../../../../../Redux/Styling/SlotProps';
import { validateField } from '../Utils/validateEntries';
import { UpdateFieldValueProps } from './FlexibleTypeFields';
import { useHandleOnFocus } from './FieldComponentsHelper';

interface IFieldProps {
	field: IFormField;
	parentForm: IForm | null
	updateFieldValue: (props: UpdateFieldValueProps) => void;
	persistField: (field: IFormField, setIsPersisted: boolean) => void;
}



export default function StringField(props: IFieldProps) {
	const { field, parentForm, updateFieldValue, persistField } = props;
	const [validField, setValidField] = useState(true);
	const {fetchUniqueFieldValue} = useHandleOnFocus();
	

	const isMandatory =
		field.field_options?.some(
			(option) =>
				option.option === FieldOptionTypes.RequiredField &&
				option.active === true,
		) ?? false;


	useEffect(() => {
		setValidField(validateField(field).isValid);
	}, [field.field_value, field.field_extensions]);



	const seleniumId = `seleniumId-${field.field_type}-${field.field_name.replace(/\s/g, "-")}`;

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
			onFocus={() => {
				console.log("Has Extension", field.field_extensions);
				
				fetchUniqueFieldValue({ field, parentForm, persistField });
			}}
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
