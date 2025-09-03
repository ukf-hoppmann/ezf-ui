import { Grid2 } from "@mui/material";
import { IForm, IProcess } from "../../../../Redux/Entities/ProcessManagerEntities";
import TemplateLoader from "./TemplateLoader";
import NewProcessButton from "./NewProcessButton";
import RenameTemplateButton from "./RenameTemplateButton";


interface IProcessSelectionsProps {
    setProcessTemplate: (template: IProcess) => void;
    curProcessTemplate: IProcess
    setCurForm: (form: IForm) => void;

}

export default function ProcessSelections(props: IProcessSelectionsProps) {
    const { setProcessTemplate, curProcessTemplate, setCurForm } = props;


    return (
        <>
            <Grid2
                size={12}
                children={<TemplateLoader
                    setProcessTemplate={setProcessTemplate}
                />}
            />

            
            <Grid2
                size={6}
                children={<RenameTemplateButton
                    templateData={curProcessTemplate}
                    setTemplateData={setProcessTemplate}
                />}
            />

            <Grid2 
                size={6}
                children={<NewProcessButton 
                    setCurForm={setCurForm}
                    setProcessTemplate={setProcessTemplate}
                />}
            />


        </>
    )
}