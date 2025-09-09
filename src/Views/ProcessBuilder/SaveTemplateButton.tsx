import { Button } from "@mui/material";
import { IProcess } from "../../Redux/Entities/ProcessManagerEntities";



interface ISaveTemplateButtonProps {
    templateData: IProcess;
}
export function SaveTemplateButton({ templateData }: ISaveTemplateButtonProps) {


    const handleSave = () => {
        console.log(templateData);
        console.log(templateData.forms);
        
        
    }

    return (
        <Button
            variant="outlined"
            onClick={handleSave}
            fullWidth
        >
            Save Process Template
        </Button>
    );
}