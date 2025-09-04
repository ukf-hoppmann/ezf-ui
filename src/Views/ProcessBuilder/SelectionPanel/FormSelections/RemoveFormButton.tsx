import { Button } from "@mui/material";
import { IForm, IProcess } from "../../../../Redux/Entities/ProcessManagerEntities";
import { RemoveCircle } from "@mui/icons-material";



interface RemoveFormProps {
    curProcess: IProcess
    curForm: IForm
    setProcessTemplate: (template: IProcess) => void;
}


export function RemoveForm(props: RemoveFormProps) {
    const { curProcess, setProcessTemplate, curForm } = props;
    
    const handleButtonClick = () => {
        let curProcessCopy = { ...curProcess };

        console.log(curProcessCopy);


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
            children={"Remove"}
            startIcon={<RemoveCircle />}
        />
    );
}


