import { Grid } from "@mui/material";
import ProcessTemplateLoader from "../../../Basics/FunctionalElements/TemplateLoader";
import {NewProcessButton} from "./NewProcessButton";
import { useProcessBuilderContext } from "../../ProcessBuilderContext/ProcessBuilderContext";
import { useTranslation } from "react-i18next";


export default function ProcessSelections() {

    const { setNewProcessTemplate } = useProcessBuilderContext();
    const { t } = useTranslation();
    
    return (
        <>
            <Grid
                size={12}
                children={
                    <ProcessTemplateLoader
                        setProcessTemplate={setNewProcessTemplate}
                        includeInactives={true}
                        buttonName={t("general.buttons.open")}
                        fullTemplate
                    />}
            />

            <Grid 
                size={12}
                children={<NewProcessButton 
                    setProcessTemplate={setNewProcessTemplate}
                />}
            />


        </>
    )
}