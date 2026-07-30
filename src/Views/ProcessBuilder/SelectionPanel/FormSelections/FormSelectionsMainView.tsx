import { LabelImportant } from "@mui/icons-material";
import { FormControlLabel, Grid } from "@mui/material";
import { useTranslation } from "react-i18next";
import { AddForm } from "./AddFormButton";
import { RemoveForm } from "./RemoveFormButton";



export default function FormSelections () {

    const { t } = useTranslation();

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

