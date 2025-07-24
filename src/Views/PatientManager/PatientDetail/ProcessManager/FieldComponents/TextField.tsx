import { TextField } from '@mui/material';
import { useEffect, useState } from 'react';
import { IFormField } from '../../../../../Redux/Entities/ProcessManagerEntities';
import {
    slotPropsBuilder,
    slotPropsChoices,
} from '../../../../../Redux/Styling/SlotProps';
import { UpdateFieldValueProps, validateField } from './FlexibleTypeFields';

interface IFieldProps {
  field: IFormField;
  updateFieldValue: (props: UpdateFieldValueProps) => void;
  persistField: (field: IFormField) => void;
}



export default function StringField(props: IFieldProps) {
  const { field, updateFieldValue, persistField } = props;
  const [validField, setValidField] = useState(true);
  useEffect(() => {
    setValidField(!Boolean(validateField(field)));
  }, [field.field_value]);
  return (
    <TextField
      label={field.field_label}
      slotProps={slotPropsBuilder([slotPropsChoices.shrinkLable()])}
      fullWidth
      value={field.field_value ?? ''}
      required={field.field_mandatory}
      error={!validField}
      multiline
      onChange={(e) => {
        if (e.target.value === '') {
          updateFieldValue({ field, newValue: null, persistField });
        } else {
          updateFieldValue({ field, newValue: e.target.value, persistField });
        }
      }}
    />
  );
}
