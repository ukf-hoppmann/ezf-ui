import { Button } from "@mui/material";
import { IFormField } from "../../../../../Redux/Entities/ProcessManagerEntities";
import { AppDispatch, useAppDispatch, useAppSelector } from "../../../../../Redux/ReduxStore";
import { fetchFormBuilder } from "../../../../Basics/FunctionalElements/TemplateLoader";
import { confirmationModalThunkWithBody } from "../../../../../Redux/LoggingAndUserinteractions/ModalThunk";
import { IConfirmationModalInfo } from "../../../../../Redux/Entities/ModalEntities";


interface IFieldProps {
  field: IFormField;
//   updateFieldValue: (props: UpdateFieldValueProps) => void;
  persistField: (field: IFormField) => void;
//   persistForm: () => void;
}



export default function(props: IFieldProps) {

    const {field, persistField} = props
    const curProcess = useAppSelector(state => state.patientManager.curProcess)
    const dispatch = useAppDispatch()

    const seleniumId = `seleniumId-${field.field_type}-${field.field_name.replace(/\s/g, '-')}`;

    const recursiveFormId = field.field_options?.[0]?.option ?? undefined
    
    return (
        <>
            <Button
                variant="outlined"
                data-seleniumtestid={seleniumId}
                onClick={() => {
                    const form = fetchForm(recursiveFormId, curProcess?.process_value_id, dispatch)
                    openFormModal(dispatch)
                }}
            >
                {field.field_label} 
            </Button>
        
        </>
    )

}






function openFormModal(dispatch: AppDispatch) {

    const modalBody = () => {
        return (
            <h1>Form Modal</h1>
        )
    }

    const confirmationObject: IConfirmationModalInfo = {

    }

    const response = dispatch(confirmationModalThunkWithBody(
        confirmationObject,
        {
            body: modalBody,
            bodyData: null
        }
    ))

}








function fetchForm(
    formId: string | undefined,
    curProcessId: string | undefined,
    dispatch: AppDispatch
) {

    console.log(formId);
    console.log("ProcessID ", curProcessId);
    
    if (!formId || !curProcessId) {
        console.error("Form ID or Process ID is missing");
        return;
    }

    fetchFormBuilder({
        template: false,
        pid: curProcessId,
        fid: formId,
        includeInactives: true
    },
    dispatch
    ).then((response) => {
        console.log("Fetched form: ", response);
    })


}