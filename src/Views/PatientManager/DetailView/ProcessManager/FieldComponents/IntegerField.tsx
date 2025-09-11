import { TextField } from '@mui/material';
import { useEffect, useState } from 'react';
import { IFormField } from '../../../../../Redux/Entities/ProcessManagerEntities';
import { UpdateFieldValueProps, validateField } from './FlexibleTypeFields';
import { slotPropsBuilder, slotPropsChoices } from '../../../../../Redux/Styling/SlotProps';

interface IFieldProps {
  field: IFormField;
  updateFieldValue: (props: UpdateFieldValueProps) => void;
  persistField: (field: IFormField) => void;
}



export default function IntegerField(props: IFieldProps) {
  const { field, updateFieldValue, persistField } = props;

  const [validField, setValidField] = useState(true);
  useEffect(() => {
    setValidField(!Boolean(validateField(field)));
  }, [field.field_value]);

  return (
    <TextField
      type='number'
      label={field.field_label}
      value={field.field_value ?? ''}
      fullWidth
      error={!validField}
      required={field.field_mandatory}
      slotProps={slotPropsBuilder([slotPropsChoices.shrinkLable])}
      onChange={(e) => {
        let parsVal = parseInt(e.target.value);
        updateFieldValue({ field, newValue: isNaN(parsVal) ? null : parsVal, persistField });
      }}
    />
  );
}
