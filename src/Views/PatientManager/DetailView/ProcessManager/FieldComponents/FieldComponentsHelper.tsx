import { useLazyGetFieldExtensionsQuery } from "../../../../../Redux/Api/PatientManager/PatientManagerApi";
import { FieldOptionTypes, getEmptyFieldExtension, IForm, IFormField } from "../../../../../Redux/Entities/ProcessManagerEntities";


export interface HandleOnFocusProps {
    field: IFormField
    parentForm: IForm | null
    persistField: (field: IFormField, setIsPersisted: boolean) => void
}

export function useHandleOnFocus() {

    const [fetchFieldExtensions] = useLazyGetFieldExtensionsQuery()
    
    async function fetchUniqueFieldValue (props: HandleOnFocusProps) {
        const { field, parentForm, persistField } = props;
        if (!parentForm) return
    
            if (field.field_options?.some(
                (option) =>
                    option.option === FieldOptionTypes.UniqueFieldValue &&
                    option.active === true,
            )) {
    
                if (field.field_extensions) return
                
                const fetchParamList = []
                fetchParamList.push("fieldId=" + field.field_id)
                fetchParamList.push("formId=" + parentForm.form_id)
                fetchParamList.push("optionNames=" + FieldOptionTypes.UniqueFieldValue)
                fetchParamList.push("value=" + field.field_value)
                
    
                fetchFieldExtensions(fetchParamList.join("&"))
                    .then((response) => {
                        console.log(response.data);
                        
                        const fieldCopy = {...field, field_extensions: response.data ?? getEmptyFieldExtension()}
                        persistField(fieldCopy, false)
                    })
            }
        }
    
    return {
        fetchUniqueFieldValue
    }
}
