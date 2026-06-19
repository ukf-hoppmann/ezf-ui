import { TextField } from '@mui/material';
import { useEffect, useState } from 'react';
import { useLazyGetFieldExtensionsQuery } from '../../../../../Redux/Api/PatientManager/PatientManagerApi';
import { setFormField } from '../../../../../Redux/Api/PatientManager/PatientManagerSlice';
import { FieldOptionTypes, IForm, IFormField } from '../../../../../Redux/Entities/ProcessManagerEntities';
import { useAppDispatch } from '../../../../../Redux/ReduxStore';
import {
	slotPropsBuilder,
	slotPropsChoices,
} from '../../../../../Redux/Styling/SlotProps';
import { validateField } from '../Utils/validateEntries';
import { UpdateFieldValueProps } from './FlexibleTypeFields';

interface IFieldProps {
	field: IFormField;
	parentForm: IForm | null
	updateFieldValue: (props: UpdateFieldValueProps) => void;
	persistField: (field: IFormField) => void;
}



export default function StringField(props: IFieldProps) {
	const { field, parentForm, updateFieldValue, persistField } = props;
	const [validField, setValidField] = useState(true);
	const [fetchFieldExtensions] = useLazyGetFieldExtensionsQuery()
	const dispatch = useAppDispatch()

	const isMandatory =
		field.field_options?.some(
			(option) =>
				option.option === FieldOptionTypes.RequiredField &&
				option.active === true,
		) ?? false;


	useEffect(() => {
		console.log("HI", field.field_extensions);
		
		setValidField(validateField(field).isValid);
	}, [field.field_value]);

	useEffect(() => {
		console.log("Ohlala", field.field_extensions);
		
	}, [field.field_extensions]);




	const seleniumId = `seleniumId-${field.field_type}-${field.field_name.replace(/\s/g, "-")}`;

  
	// console.log("String label", field.field_label);
    // console.log("String extension", field.field_extensions);

	const handelOnFocus = async () => {
		if (!parentForm) return

		if (field.field_options?.some(
			(option) =>
				option.option === FieldOptionTypes.UniqueFieldValue &&
				option.active === true,
		)) {
			const fetchParamList = []
			fetchParamList.push("fieldId=" + field.field_id)
			fetchParamList.push("formId=" + parentForm.form_id)
			fetchParamList.push("optionNames=" + FieldOptionTypes.UniqueFieldValue)
			fetchParamList.push("value=" + field.field_value)

			fetchFieldExtensions(fetchParamList.join("&"))
				.then((response) => {
					if (response.data) {
						const fieldCopy = {...field, field_extensions: response.data}
						console.log(fieldCopy);
						
						dispatch(setFormField(fieldCopy))

					}
				})
		}
	}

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
				handelOnFocus()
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
