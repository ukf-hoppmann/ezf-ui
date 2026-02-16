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

export default function DateField(props: IFieldProps) {
  const { field, updateFieldValue, persistField } = props;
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

    // Add seleniumId for testing purposes
    const seleniumId = `seleniumId-${field.field_type}-${field.field_name.replace(/\s/g, '-')}`;

    // const dateInputProps = {
    //   input: slotPropsChoices.addSeleniumId(seleniumId),
    // }
    
    I BREAK ON PURPOSE:
    SELENIUM DOES NOT SET THE SELENIUMID PROPERLY ON DATE BUT RATHER ON THE WRAPPING TEXTFIELD. AT LEAST MOSTE LIKELY

    return slotPropsBuilder([slotPropsChoices.shrinkLable, maxDate, slotPropsChoices.addSeleniumId(seleniumId)]);
  };

  console.log(slotProps());
  

  return (
    <TextField
      type='date'
      label={field.field_label}
      fullWidth
      value={field.field_value ?? ''}
      required={field.field_mandatory}
      error={!validField}
      onChange={(e) => {
        if (e.target.value === '') {
          updateFieldValue({ field, newValue: null, persistField });
        } else {
          updateFieldValue({ field, newValue: e.target.value, persistField });
        }
      }}
      slotProps={slotProps()}
    />
  );
}
