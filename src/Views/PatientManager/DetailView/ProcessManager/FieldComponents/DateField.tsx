import { TextField } from '@mui/material';
import { useEffect, useState } from 'react';
import { FieldOptionTypes, IForm, IFormField } from '../../../../../Redux/Entities/ProcessManagerEntities';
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

export default function DateField(props: IFieldProps) {
  const { field, updateFieldValue, persistField, parentForm } = props;
  const [validField, setValidField] = useState(true);
  const {fetchUniqueFieldValue} = useHandleOnFocus()
  
  const isMandatory = field.field_options?.some(option => option.option === FieldOptionTypes.RequiredField && option.active === true) ?? false
  
  useEffect(() => {
    setValidField(validateField(field).isValid);
  }, [field.field_value]);

  
  

  // get max date for date field if restriction_dateField_min_date is set
  const getMaxDateProp = () => {
    let maxDate = {};
    if (field.restriction_dateField_min_date) {
      if (field.restriction_dateField_min_date === 'today') {
        maxDate = {
          htmlInput: { max: new Date().toLocaleDateString('en-CA') },
        };
      } else {
        maxDate = {
          htmlInput: { max: field.restriction_dateField_min_date },
        };
      }
    }
    return maxDate;
  }

  
  // Add seleniumId for testing purposes
  const seleniumId = `seleniumId-${field.field_type}-${field.field_name.replace(/\s/g, '-')}`;



  return (
    <TextField
      slotProps={slotPropsBuilder([slotPropsChoices.shrinkLable, slotPropsChoices.addSeleniumId(seleniumId), getMaxDateProp()])}
      type='date'
      label={field.field_label}
      fullWidth
      value={field.field_value ?? ''}
      required={isMandatory}
      error={!validField}
      onFocus={() => {
				fetchUniqueFieldValue({ field, parentForm, persistField });
			}}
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
