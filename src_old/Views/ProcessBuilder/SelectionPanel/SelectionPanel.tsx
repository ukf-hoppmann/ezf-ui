import { LabelImportant } from "@mui/icons-material";
import { Divider, FormControlLabel, Grid } from "@mui/material";
import { PreviewTemplateButton } from "../PreviewButton";
import { SaveTemplateButton } from "../SaveTemplateButton";
import FieldChooser from "./FieldSelections/FieldSelectionsMainView";
import FormSelections from "./FormSelections/FormSelectionsMainView";
import ProcessSelections from "./ProcessSelections/ProcessSelctions";
import { useTranslation } from "react-i18next";



export default function SelectionPanel() {

    const { t } = useTranslation();

    return (
        <Grid
            container
            spacing={1}
            sx={{
                justifyContent: 'center',
                alignItems: 'center'
            }}
        >

            

            <Grid size={12}
                children={<FormControlLabel
                    label={t("builder.general.process")}
                    control={<LabelImportant />}
                />}
            />

            <ProcessSelections />



            <Grid size={12} children={<Divider />} />
            
            <FormSelections />

            <Grid size={12} children={<Divider />} />

            <FieldChooser />

            <Grid size={12} children={<Divider />} />

            <Grid size={12} >
                <PreviewTemplateButton />
            </Grid>
            
            <Grid size={12} >
                <SaveTemplateButton />
            </Grid>
            
            

        </Grid>
    )


}