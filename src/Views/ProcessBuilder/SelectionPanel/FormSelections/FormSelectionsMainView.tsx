import { LabelImportant } from "@mui/icons-material";
import { FormControlLabel, Grid } from "@mui/material";
import { AddForm } from "./AddFormButton";
import { RemoveForm } from "./RemoveFormButton";
import { useProcessBuilderContext } from "../../ProcessBuilderContext/ProcessBuilderContext";
import { useEffect } from "react";
import { useTranslation } from "react-i18next";



export default function FormSelections () {

    const {navigationStack} = useProcessBuilderContext()
    const { t } = useTranslation();

    useEffect(() => {
        // only show form selection if we are on root level, otherwise show the field options for the current field
        // this is because the form selection is only relevant for the root level, when we are on a child form, we want to show the options for the current field instead of the form selection
        // console.log(navigationStack);
        
    }, [navigationStack])
    return (
        <>
            <Grid size={12}>
                    <FormControlLabel 
                        label={t("builder.general.forms")}
                        control={<LabelImportant />}
                    />

            </Grid>

            <Grid size={6}>
                <AddForm />
            </Grid>

            <Grid size={6}>
                <RemoveForm />
            </Grid>
        </>

    )
}

