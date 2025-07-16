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

export default function DateField(props: IFieldProps) {
  const { field, updateFieldValue } = props;
  const [validField, setValidField] = useState(true);
  useEffect(() => {
    setValidField(!Boolean(validateField(field)));
  }, [field.field_value]);

  // prepare the input props depending on the options
  const slotProps = () => {
    let maxDate = {};
    if (field.restriction_dateField_min_date) {
      if (field.restriction_dateField_min_date === 'today') {
        maxDate = {
          input: {
            inputProps: { max: new Date().toLocaleDateString('en-CA') },
          },
        };
      } else {
        maxDate = {
          input: { inputProps: { max: field.restriction_dateField_min_date } },
        };
      }
    }
    return slotPropsBuilder([slotPropsChoices.shrinkLable, maxDate]);
  };

  return (
    <TextField
      type='date'
      label={field.field_name}
      fullWidth
      value={field.field_value ?? ''}
      required={field.field_mandatory}
      error={!validField}
      onChange={(e) => {
        console.log(`DateField: ${e.target.value}`);
        console.log(e.target.value === '');
        if (e.target.value === '') {
          updateFieldValue(field, null);
        } else {
          updateFieldValue(field, e.target.value);
        }
      }}
      slotProps={slotProps()}
    />
  );
}
