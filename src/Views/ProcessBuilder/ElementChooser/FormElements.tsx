import { Button, TextField } from "@mui/material";
import { createNewForm, IForm, IProcess } from "../../../Redux/Entities/ProcessManagerEntities";
import { IConfirmationModalInfo } from "../../../Redux/Entities/ModalEntities";
import { useAppDispatch } from "../../../Redux/ReduxStore";
import { confirmationModalThunkWithBody,  } from "../../../Redux/LoggingAndUserinteractions/ModalThunk";


interface FormElementsProps {
    setProcessTemplate: (template: IProcess) => void;
    curProcess: IProcess
}

export function AddForm(props: FormElementsProps) {
    const { curProcess, setProcessTemplate } = props;
    const dispatch = useAppDispatch()

    const handleButtonClick = async () => {
        let newFormTemplate = createNewForm();
        
        const confirmationObject = {
            alertType: undefined,
            modalHeader: 'Add informations for new Form',
            userMessage: 'Please enter specifications'
        } as IConfirmationModalInfo
        
        const response = await dispatch(confirmationModalThunkWithBody(confirmationObject, AddFormModalBody, newFormTemplate))
        
        console.log(response);
        

        let curProcessCopy = { ...curProcess };
        newFormTemplate.form_position = curProcessCopy.forms?.length || 0; // Set position based on current number of forms

        curProcessCopy.forms?.push(newFormTemplate);
        setProcessTemplate(curProcessCopy);

    };

    return (
        <Button
            variant="outlined"
            onClick={handleButtonClick}
            fullWidth
        >Add Form</Button>
    );
}


function AddFormModalBody(bodyData: IForm) {

    return(
        <>
            <TextField 
                label='This is a test Field'
            />
        </>
    )
}



















interface RemoveFormProps extends FormElementsProps {
    curForm: IForm;
}


export function RemoveForm(props: RemoveFormProps) {
    const { curProcess, setProcessTemplate, curForm } = props;
    
    const handleButtonClick = () => {
        let curProcessCopy = { ...curProcess };
        curProcessCopy.forms = curProcessCopy.forms?.filter(form => form.form_id !== curForm?.form_id) || [];

        curProcessCopy.forms.forEach((form, idx) => {
            form.form_position = idx;
        });
        
        setProcessTemplate(curProcessCopy);
    };

    return (
        <Button
            variant="outlined"
            onClick={handleButtonClick}
            fullWidth
        >Remove Form</Button>
    );
}


