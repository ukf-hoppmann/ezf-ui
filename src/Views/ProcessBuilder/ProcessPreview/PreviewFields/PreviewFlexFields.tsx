import { IFormField } from "../../../../Redux/Entities/ProcessManagerEntities"

interface FlexibleTypeFieldProps {
    field: IFormField
    persistField: (field: IFormField) => void
}

export default function ProcessPreviewFlexFields (props: FlexibleTypeFieldProps) {

    const { field, persistField } = props



    // this switch statement checks the field type and renders the appropriate field component
    // it also passes the field and persistField function to the component
    // if the field type is not recognized, it returns a message indicating that the field type
    switch (field.field_type) {
        case "datetime": {
            return(
                <>
                </>
                // <DateTimeField 
                //     field={field}
                //     updateFieldValue={fieldValueUpdater}
                //     persistField={persistField}
                // />
            )
        }
        case "date": {
            return (
                <>
                </>
                // <DateField 
                //     field={field}
                //     updateFieldValue={fieldValueUpdater}
                //     persistField={persistField}
                // />
            )
        }
        case "bool": {
            return (
                <>
                </>
                // <BoolField 
                //     field={field}
                //     updateFieldValue={fieldValueUpdater}
                //     persistField={persistField}
                // />
            )

        }
        case "integer": {
            return (
                <>
                </>
                // <IntegerField 
                //     field={field}
                //     updateFieldValue={fieldValueUpdater}
                //     persistField={persistField}
                // />
            )
        }
        case "float": {
            return(
                <>
                </>
                // <FloatField 
                //     field={field}
                //     updateFieldValue={fieldValueUpdater}
                //     persistField={persistField}
                // />
            )
        }
        case "enum": {
            return(
                <>
                </>
                // <EnumField 
                //     field={field}
                //     updateFieldValue={fieldValueUpdater}
                //     persistField={persistField}
                // />
            )
        }
        case "str": {
            return(
                <>
                </>
                // <StringField 
                //     field={field}
                //     updateFieldValue={fieldValueUpdater}
                //     persistField={persistField}
                // />
            )
        }

        default:
            return (
                <h3>The field {field.field_type} could not be mapped.</h3>
            )
    }
}
