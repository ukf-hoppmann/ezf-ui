import { Button } from "@mui/material";
import { IFormField } from "../../../../../Redux/Entities/ProcessManagerEntities";
import { UpdateFieldValueProps } from "./FlexibleTypeFields";


interface IFieldProps {
  field: IFormField;
  updateFieldValue: (props: UpdateFieldValueProps) => void;
  persistField: (field: IFormField) => void;
}



export default function(props: IFieldProps) {

    const {field, updateFieldValue, persistField} = props

    const seleniumId = `seleniumId-${field.field_type}-${field.field_name.replace(/\s/g, '-')}`;

    return (
        <Button
            data-seleniumtestid={seleniumId}
        >
            This is a placeholder for the field {field.field_name} of type {field.field_type}. Please implement the appropriate field component for this field type.
        </Button>    
    )

}