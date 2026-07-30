import { JSX } from '@emotion/react/jsx-runtime';
import { MenuItem, TextField } from '@mui/material';
import { useEffect, useState } from 'react';
import { FieldOptionTypes, IEnumOption, IForm, IFormField } from '../../../../../Redux/Entities/ProcessManagerEntities';
import {
  slotPropsBuilder,
  slotPropsChoices,
} from '../../../../../Redux/Styling/SlotProps';
import { UpdateFieldValueProps } from './FlexibleTypeFields';
import { validateField } from '../Utils/validateEntries';
import { useHandleOnFocus } from './FieldComponentsHelper';

interface IFieldProps {
  field: IFormField;
  parentForm: IForm | null
  updateFieldValue: (props: UpdateFieldValueProps) => void;
  persistField: (field: IFormField, setIsPersisted: boolean) => void;
}


export default function EnumField(props: IFieldProps) {
  const { field, updateFieldValue, persistField, parentForm } = props;

  const [validField, setValidField] = useState(true);
  const isMandatory = field.field_options?.some(option => option.option === FieldOptionTypes.RequiredField && option.active === true) ?? false
  const {fetchUniqueFieldValue} = useHandleOnFocus()

  useEffect(() => {
    setValidField(validateField(field).isValid);
  }, [field.field_value]);

  // Add seleniumId for testing purposes
  const seleniumId = `seleniumId-${field.field_type}-${field.field_name.replace(/\s/g, '-')}`;


  return (
    <TextField
      slotProps={slotPropsBuilder([slotPropsChoices.shrinkLable(), slotPropsChoices.addSeleniumIdSelect(seleniumId)])}
      select
      fullWidth
      label={field.field_label}
      value={field.field_value ?? ''}
      required={isMandatory}
      error={!validField}
      onFocus={() => {
        fetchUniqueFieldValue({ field, parentForm, persistField });
      }}
      
      onChange={(e) => {
        updateFieldValue({ field, newValue: e.target.value, persistField });
      }}
    >
      {prepareMenuItems(field.enum_options)}
    </TextField>
  );
}


function prepareMenuItems(
  enumOptions: IEnumOption[] | undefined,
) {
    
    // If no enum values are provided, return an empty array
  if (!enumOptions || enumOptions.length === 0) return (<MenuItem value={undefined} key={'none'} />)

  // Create a list of MenuItem components from the enum values
  // Start with a "None" option
  // This is useful for cases where the user might want to clear the selection

  let menuItemList: JSX.Element[] = [];
  menuItemList.push(
    <MenuItem key='none' value={undefined} >
      No Selection
    </MenuItem>
  )
  
  const sortedOptions = structuredClone(enumOptions)
  sortedOptions.sort((a, b) => (a.position ?? 0) - (b.position ?? 0));

  sortedOptions.forEach((option: IEnumOption) => {
    if (option.active === false) return // skip inactive options
    menuItemList.push(
      <MenuItem key={option.id} value={option.id} >
        {option.option}
      </MenuItem>
    )
  })

  return menuItemList;

}