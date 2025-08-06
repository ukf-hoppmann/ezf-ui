import { Button, FormControlLabel, Stack, TextField, Typography } from "@mui/material";
import { createNewForm, IForm, IProcess } from "../../../Redux/Entities/ProcessManagerEntities";
import { IConfirmationModalInfo } from "../../../Redux/Entities/ModalEntities";
import { useAppDispatch } from "../../../Redux/ReduxStore";
import { confirmationModalThunkWithBody,  } from "../../../Redux/LoggingAndUserinteractions/ModalThunk";
import {v4 as uuidv4} from 'uuid'
import { Delete, DeleteRounded, Edit, EightK, Remove, RemoveCircle } from "@mui/icons-material";


interface IFormElementsProps {
    setProcessTemplate: (template: IProcess) => void;
    curProcess: IProcess
}

export function AddForm(props: IFormElementsProps) {
    const { curProcess, setProcessTemplate } = props;
    const dispatch = useAppDispatch()

    const handleButtonClick = async () => {
        let newFormTemplate = createNewForm();
        newFormTemplate.form_name = curProcess.process_name + "_" + uuidv4()
        
        const confirmationObject = {
            alertType: undefined,
            modalHeader: 'Add informations for new Form',
        } as IConfirmationModalInfo
        
        const response = await dispatch(confirmationModalThunkWithBody(confirmationObject, AddOrEditFormModalBody, newFormTemplate))
        
        if (response.buttonSelection) {
            newFormTemplate = response.data
            let curProcessCopy = { ...curProcess };
            newFormTemplate.form_position = curProcessCopy.forms?.length || 0; // Set position based on current number of forms
            curProcessCopy.forms?.push(newFormTemplate);
            setProcessTemplate(curProcessCopy);
        }
        

    };

    return (
        <Button
            variant="outlined"
            onClick={handleButtonClick}
            fullWidth
        >Add Form</Button>
    );
}










interface IEditFormProps extends IFormElementsProps {
    curForm: IForm
}

export function EditForm(props: IEditFormProps) {

    const {setProcessTemplate, curProcess, curForm} = props
    const dispatch = useAppDispatch()

    const handleEditButtonClick = async () => {
        let newFormTemplate = structuredClone(curForm)
         const confirmationObject = {
            alertType: undefined,
            modalHeader: 'Add informations for new Form',
        } as IConfirmationModalInfo
        
        
        const response = await dispatch(confirmationModalThunkWithBody(confirmationObject, AddOrEditFormModalBody, newFormTemplate))
        
        if (response.buttonSelection) {
            newFormTemplate = response.data
            let curProcessCopy = { ...curProcess };
            curProcessCopy.forms = curProcessCopy.forms.map(origForm => 
                origForm.form_id === newFormTemplate.form_id ? newFormTemplate : origForm
            ) || []
            setProcessTemplate(curProcessCopy);
        }

    }

    return (
        <Button
            variant="outlined"
            fullWidth
            onClick={handleEditButtonClick}
            children={<Edit fontSize="medium" />}
        />
    )
}








/**
 * This function returns the body for the confirmation modal in both cases
 * upon creating a new Form and upon editing an existing Form
 * @param bodyData 
 * @returns 
 */

function AddOrEditFormModalBody(bodyData: IForm) {

    return(
        <Stack spacing={2}>
            <TextField 
                label='Add form name here'
                defaultValue={bodyData.form_label}
                onChange={(e) => bodyData.form_label = e.currentTarget.value}
            />

            <TextField
                label='Add a uniqu form name'
                defaultValue={bodyData.form_name}
                onChange={(e) => bodyData.form_name = e.currentTarget.value}
            />
        </Stack>
    )
}



















interface RemoveFormProps extends IFormElementsProps {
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
            children={<RemoveCircle />}
        />
    );
}


