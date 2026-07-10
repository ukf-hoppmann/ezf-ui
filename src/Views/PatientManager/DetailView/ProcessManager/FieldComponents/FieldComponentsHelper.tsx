import { useLazyGetFieldExtensionsQuery } from "../../../../../Redux/Api/PatientManager/PatientManagerApi";
import { setFieldExtensions } from "../../../../../Redux/Api/PatientManager/PatientManagerSlice";
import { FieldOptionTypes, getEmptyFieldExtension, IForm, IFormField } from "../../../../../Redux/Entities/ProcessManagerEntities";
import { useAppDispatch } from "../../../../../Redux/ReduxStore";


export interface HandleOnFocusProps {
    field: IFormField
    parentForm: IForm | null
    persistField: (field: IFormField, setIsPersisted: boolean) => void
}

export function useHandleOnFocus() {

    const [fetchFieldExtensions] = useLazyGetFieldExtensionsQuery();
    const dispatch = useAppDispatch();

    async function fetchUniqueFieldValue(props: HandleOnFocusProps) {
        const { field, parentForm } = props;
        if (!parentForm) return;

        if (field.field_options?.some(
            (option) =>
                option.option === FieldOptionTypes.UniqueFieldValue &&
                option.active === true,
        )) {
            if (field.field_extensions || !parentForm.form_value_id) return;

            const fetchParamList = [];
            fetchParamList.push("fieldId=" + field.field_id);
            fetchParamList.push("formId=" + parentForm.form_id);
            fetchParamList.push("optionNames=" + FieldOptionTypes.UniqueFieldValue);
            fetchParamList.push("formValueId=" + (parentForm.form_value_id ));

            fetchFieldExtensions(fetchParamList.join("&"))
                .then((response) => {
                    dispatch(setFieldExtensions({
                        formValueId: parentForm.form_value_id ?? null,
                        fieldId: field.field_id,
                        fieldExtensions: response.data ?? getEmptyFieldExtension(),
                    }));
                });
        }
    }

    return {
        fetchUniqueFieldValue
    };
}
