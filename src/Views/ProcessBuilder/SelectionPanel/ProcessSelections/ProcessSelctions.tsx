import { Grid2 } from "@mui/material";
import { IProcess } from "../../../../Redux/Entities/ProcessManagerEntities";
import NewProcessButton from "./NewProcessButton";
import RenameTemplateButton from "./RenameTemplateButton";
import ProcessTemplateLoader from "../../../Basics/FunctionalElements/TemplateLoader";


interface IProcessSelectionsProps {
    setProcessTemplate: (template: IProcess) => void;
    curProcessTemplate: IProcess

}

export default function ProcessSelections(props: IProcessSelectionsProps) {
    const { setProcessTemplate, curProcessTemplate } = props;


    return (
        <>
            <Grid2
                size={12}
                children={
                    <ProcessTemplateLoader
                        setProcessTemplate={setProcessTemplate}
                        buttonName="Load Process"
                        fullTemplate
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
                    setProcessTemplate={setProcessTemplate}
                />}
            />


        </>
    )
}