import { useEffect, useState } from 'react';
import { IEnumOption, IFieldValueTypes, IFormField } from '../../../../../Redux/Entities/ProcessManagerEntities';
import { UpdateFieldValueProps, validateField } from './FlexibleTypeFields';
import { MenuItem, TextField } from '@mui/material';
import {
  slotPropsBuilder,
  slotPropsChoices,
} from '../../../../../Redux/Styling/SlotProps';
import { JSX } from '@emotion/react/jsx-runtime';

interface IFieldProps {
  field: IFormField;
  updateFieldValue: (props: UpdateFieldValueProps) => void;
  persistField: (field: IFormField) => void;
}


export default function EnumField(props: IFieldProps) {
  const { field, updateFieldValue, persistField } = props;

  const [validField, setValidField] = useState(true);
  useEffect(() => {
    setValidField(!Boolean(validateField(field)));
  }, [field.field_value]);

  console.log("FIeld", field);
  

  const getOptionValueById = (optionId: IFieldValueTypes) => {
    const out = field.enum_options?.filter((o) => o.id == optionId )
    return out ? out[0] : ""
  }

  return (
    <TextField
      select
      fullWidth
      label={field.field_label}
      slotProps={slotPropsBuilder([slotPropsChoices.shrinkLable()])}
      value={String(getOptionValueById(field.field_value))}
      required={field.field_mandatory}
      error={!validField}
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
  if (!enumOptions || enumOptions.length === 0) return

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
    menuItemList.push(
      <MenuItem key={option.id} value={option.option} >
        {option.option}
      </MenuItem>
    )
  })

  return menuItemList;

}