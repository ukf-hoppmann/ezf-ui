import { Button } from "@mui/material";
import { IProcess } from "../../Redux/Entities/ProcessManagerEntities";
import { usePostProcessTemplateMutation } from "../../Redux/PatientManager/PatientManagerApi";



interface ISaveTemplateButtonProps {
    templateData: IProcess;
}
export function SaveTemplateButton({ templateData }: ISaveTemplateButtonProps) {

    const [postProcessTemplate] = usePostProcessTemplateMutation()

    const handleSave = () => {
        
        const templateList = [templateData]
        console.log(templateList);

        // console.log(templateData.forms);
        postProcessTemplate({processTemplate: templateList}).then( (response) => {
            console.log(response.data);
            console.log(response.error);
            console.log("No real implementation for persisting the template");
            
            
        })
    }

    return (
        <Button
            variant="outlined"
            onClick={handleSave}
            fullWidth
            children={"Save Process Template"}
        />
    );
}