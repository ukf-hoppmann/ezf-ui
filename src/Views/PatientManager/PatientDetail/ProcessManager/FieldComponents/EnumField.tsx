import { useEffect, useState } from 'react';
import { IFormField } from '../../../../../Redux/Entities/ProcessManagerEntities';
import { validateField } from './FlexibleTypeFields';
import { MenuItem, TextField } from '@mui/material';
import {
  slotPropsBuilder,
  slotPropsChoices,
} from '../../../../../Redux/Styling/SlotProps';

interface IFieldProps {
  field: IFormField;
  updateFieldValue: (field: IFormField, value: number | string) => void;
}

export default function EnumField(props: IFieldProps) {
  const { field, updateFieldValue } = props;

  const [validField, setValidField] = useState(true);
  useEffect(() => {
    setValidField(!Boolean(validateField(field)));
  }, [field.field_value]);
  return (
    <TextField
      select
      fullWidth
      label={field.field_name}
      slotProps={slotPropsBuilder([slotPropsChoices.shrinkLable()])}
      value={String(field.field_value ?? '')}
      required={field.field_mandatory}
      error={!validField}
      onChange={(e) => {
        updateFieldValue(field, e.target.value);
      }}
    >
      {field.enum_values?.map((element) => (
        <MenuItem key={element} value={element}>
          {element}
        </MenuItem>
      ))}
    </TextField>
  );
}
