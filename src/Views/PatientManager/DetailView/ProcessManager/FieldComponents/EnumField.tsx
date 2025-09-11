import { useEffect, useState } from 'react';
import { IFormField } from '../../../../../Redux/Entities/ProcessManagerEntities';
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
  return (
    <TextField
      select
      fullWidth
      label={field.field_label}
      slotProps={slotPropsBuilder([slotPropsChoices.shrinkLable()])}
      value={String(field.field_value ?? '')}
      required={field.field_mandatory}
      error={!validField}
      onChange={(e) => {
        updateFieldValue({ field, newValue: e.target.value, persistField });
      }}
    >
      {prepareMenuItems(field.enum_values)}
    </TextField>
  );
}


function prepareMenuItems(
  enumValues: string[] | undefined ,
) {
    
    // If no enum values are provided, return an empty array
  if (!enumValues || enumValues.length === 0) {
    return [];
  }

  // Create a list of MenuItem components from the enum values
  // Start with a "None" option
  // This is useful for cases where the user might want to clear the selection

  let menuItemList: JSX.Element[] = [];
  menuItemList.push(
    <MenuItem key='none' value="">
      No Selection
    </MenuItem>
  )

  enumValues.forEach((element) => (
    menuItemList.push(
      <MenuItem key={element} value={element}>
        {element}
      </MenuItem>
    )
  ));
  return menuItemList;

}