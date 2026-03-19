import { Grid } from "@mui/material";
import ProcessTemplateLoader from "../../../Basics/FunctionalElements/TemplateLoader";
import NewProcessButton from "./NewProcessButton";
import { useProcessBuilderContext } from "../../ProcessBuilderContext";


export default function ProcessSelections() {

    const { setProcessTemplate } = useProcessBuilderContext();
    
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