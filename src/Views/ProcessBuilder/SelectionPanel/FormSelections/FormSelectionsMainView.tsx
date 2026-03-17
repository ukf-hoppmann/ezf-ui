import { LabelImportant } from "@mui/icons-material";
import { FormControlLabel, Grid } from "@mui/material";
import { AddForm } from "./AddFormButton";
import { RemoveForm } from "./RemoveFormButton";



export default function FormSelections () {

    return (
        <>
            <Grid size={12}>
                    <FormControlLabel 
                        label={'Forms'}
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

