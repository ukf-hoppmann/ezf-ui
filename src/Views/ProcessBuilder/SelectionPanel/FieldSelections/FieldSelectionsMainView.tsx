import { LabelImportant } from "@mui/icons-material"
import { Divider, FormControlLabel, Grid2, Stack } from "@mui/material"
import BuilderStringField from "./BuilderStringField"
import BuilderBooleanField from "./BuilderBooleanField"
import BuilderIntegerField from "./BuilderIntegerField"
import BuilderFloatField from "./BuilderFloatField"
import BuidlerDateTimeField from "./BuilderDateTimeField"
import BuilderDateField from "./BuilderDateField"
import BuilderEnumField from "./BuilderEnumField"



export default function FieldChooser() {

    return (
        <>
            <Grid2 size={12}>
                <Stack direction={'column'} spacing={1}>
                    <Divider />
                    <FormControlLabel 
                        label={'Fields'}
                        control={<LabelImportant />}
                    />

                </Stack>
            </Grid2>


            <Grid2 size={8} >
                <BuilderStringField />
            </Grid2>
            
            <Grid2 size={8}>
                <BuilderBooleanField />
            </Grid2>

            <Grid2 size={8}>
                <BuilderIntegerField />
            </Grid2>

            <Grid2 size={8}>
                <BuilderFloatField />
            </Grid2>

            <Grid2 size={8}>
                <BuidlerDateTimeField />
            </Grid2>

            <Grid2 size={8}>
                <BuilderDateField />
            </Grid2>

            <Grid2 size={8}>
                <BuilderEnumField />
            </Grid2>

        </>
    )
}