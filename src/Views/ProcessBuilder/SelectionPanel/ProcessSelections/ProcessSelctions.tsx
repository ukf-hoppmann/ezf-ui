import { Grid2 } from "@mui/material";
import { IProcess } from "../../../../Redux/Entities/ProcessManagerEntities";
import ProcessTemplateLoader from "../../../Basics/FunctionalElements/TemplateLoader";
import NewProcessButton from "./NewProcessButton";


interface IProcessSelectionsProps {
    setProcessTemplate: (template: IProcess) => void;
}

export default function ProcessSelections(props: IProcessSelectionsProps) {
    const { setProcessTemplate } = props;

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
                size={12}
                children={<NewProcessButton 
                    setProcessTemplate={setProcessTemplate}
                />}
            />


        </>
    )
}