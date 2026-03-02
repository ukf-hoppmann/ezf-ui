import { Grid } from "@mui/material";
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
            <Grid
                size={12}
                children={
                    <ProcessTemplateLoader
                        setProcessTemplate={setProcessTemplate}
                        includeInactives={true}
                        buttonName="Load Process"
                        fullTemplate
                    />}
            />

            <Grid 
                size={12}
                children={<NewProcessButton 
                    setProcessTemplate={setProcessTemplate}
                />}
            />


        </>
    )
}