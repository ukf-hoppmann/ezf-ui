import { LabelImportant } from "@mui/icons-material"
import { FormControlLabel, Grid } from "@mui/material"
import BuilderBooleanField from "./BuilderBooleanField"
import BuilderDateField from "./BuilderDateField"
import BuidlerDateTimeField from "./BuilderDateTimeField"
import BuilderEnumField from "./BuilderEnumField"
import BuilderFloatField from "./BuilderFloatField"
import BuilderFormField from "./BuilderFormField"
import BuilderIntegerField from "./BuilderIntegerField"
import BuilderStringField from "./BuilderStringField"
import { useTranslation } from "react-i18next"



export default function FieldChooser() {
    const { t } = useTranslation();

    return (
        <>
            <Grid size={11}
                children={<FormControlLabel 
                    label={t("builder.general.fields")}
                    control={<LabelImportant />}
                />}
            />

            <Grid 
                size={8} 
                children={<BuilderStringField />}
            />

            <Grid 
                size={8} 
                children={<BuilderBooleanField />}
            />
            
            <Grid 
                size={8} 
                children={<BuilderIntegerField />}
            />

            <Grid 
                size={8} 
                children={<BuilderFloatField />}
            />

            <Grid 
                size={8} 
                children={<BuidlerDateTimeField />}
            />

            <Grid 
                size={8} 
                children={<BuilderDateField />}
            />

            <Grid 
                size={8} 
                children={<BuilderEnumField />}
            />

            <Grid 
                size={8}
                children={<BuilderFormField />}
            />
        </>
    )
}