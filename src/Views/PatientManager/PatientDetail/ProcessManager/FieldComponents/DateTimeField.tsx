import { TextField } from '@mui/material';
import { useEffect, useState } from 'react';
import { IFormField } from '../../../../../Redux/Entities/ProcessManagerEntities';
import {
    slotPropsBuilder,
    slotPropsChoices,
} from '../../../../../Redux/Styling/SlotProps';
import { validateField } from './FlexibleTypeFields';

interface IFieldProps {
  field: IFormField;
  updateFieldValue: (field: IFormField, value: string | null) => void;
}

export default function DateTimeField(props: IFieldProps) {
  const { field, updateFieldValue } = props;
  const [validField, setValidField] = useState(true);
  useEffect(() => {
    setValidField(!Boolean(validateField(field)));
  }, [field.field_value]);
  return (
    <TextField
      type='datetime-local'
      label={field.field_name}
      fullWidth
      value={field.field_value ?? ''}
      required={field.field_mandatory}
      error={!validField}
      onChange={(e) => {
        if (e.target.value === '') {
          updateFieldValue(field, null);
        } else {
          updateFieldValue(field, e.target.value);
        }
      }}
      slotProps={slotPropsBuilder([slotPropsChoices.shrinkLable])}
    />
  );
}
