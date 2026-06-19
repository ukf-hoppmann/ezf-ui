import { useLazyGetFieldExtensionsQuery } from "../../../../../Redux/Api/PatientManager/PatientManagerApi";
import { FieldOptionTypes, IForm, IFormField } from "../../../../../Redux/Entities/ProcessManagerEntities";

export interface HandleOnFocusProps {
    field: IFormField
    parentForm: IForm | null
    persistField: (field: IFormField) => void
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
                        if (response.data) {
                            const fieldCopy = {...field, field_extensions: response.data}
                            persistField(fieldCopy)
                        }
                    })
            }
        }
    return {
        fetchUniqueFieldValue
    }
}




// import { useCallback } from 'react';
// import { IFormField, IForm } from '../types'; // Adjust import path as needed

// export enum FieldOptionTypes {
//     UniqueFieldValue = 'UniqueFieldValue',
//     // Add other types as needed
// }

// export interface HandleOnFocusProps {
//     field: IFormField;
//     parentForm: IForm | null;
//     persistField: (field: IFormField) => void;
//     fetchFieldExtensions: (params: string) => Promise<any>;
// }

// export function useHandleOnFocus() {
//     const handleOnFocus = useCallback(async (props: HandleOnFocusProps) => {
//         const { field, parentForm, persistField, fetchFieldExtensions } = props;

//         if (!parentForm) return;

//         if (field.field_options?.some(
//             (option) =>
//                 option.option === FieldOptionTypes.UniqueFieldValue &&
//                 option.active === true,
//         )) {
//             if (field.field_extensions) return;

//             const fetchParamList = [];
//             fetchParamList.push("fieldId=" + field.field_id);
//             fetchParamList.push("formId=" + parentForm.form_id);
//             fetchParamList.push("optionNames=" + FieldOptionTypes.UniqueFieldValue);
//             fetchParamList.push("value=" + field.field_value);

//             try {
//                 const response = await fetchFieldExtensions(fetchParamList.join("&"));
//                 if (response.data) {
//                     const fieldCopy = { ...field, field_extensions: response.data };
//                     persistField(fieldCopy);
//                 }
//             } catch (error) {
//                 console.error('Error fetching field extensions:', error);
//             }
//         }
//     }, []);

//     return handleOnFocus;
// }
