import { LabelImportant } from "@mui/icons-material";
import { Divider, FormControlLabel, Grid } from "@mui/material";
import { PreviewTemplateButton } from "../PreviewButton";
import { SaveTemplateButton } from "../SaveTemplateButton";
import FieldChooser from "./FieldSelections/FieldSelectionsMainView";
import FormSelections from "./FormSelections/FormSelectionsMainView";
import ProcessSelections from "./ProcessSelections/ProcessSelctions";



export default function SelectionPanel() {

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
                    label={'Process'}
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