import { LabelImportant } from "@mui/icons-material"
import { FormControlLabel, Grid2 } from "@mui/material"
import BuilderBooleanField from "./BuilderBooleanField"
import BuilderDateField from "./BuilderDateField"
import BuidlerDateTimeField from "./BuilderDateTimeField"
import BuilderEnumField from "./BuilderEnumField"
import BuilderFloatField from "./BuilderFloatField"
import BuilderIntegerField from "./BuilderIntegerField"
import BuilderStringField from "./BuilderStringField"



export default function FieldChooser() {

    return (
        <>
            <Grid2 size={11}
                children={<FormControlLabel 
                    label={'Fields'}
                    control={<LabelImportant />}
                />}
            />

            <Grid2 
                size={8} 
                children={<BuilderStringField />}
            />

            <Grid2 
                size={8} 
                children={<BuilderBooleanField />}
            />
            
            <Grid2 
                size={8} 
                children={<BuilderIntegerField />}
            />

            <Grid2 
                size={8} 
                children={<BuilderFloatField />}
            />

            <Grid2 
                size={8} 
                children={<BuidlerDateTimeField />}
            />

            <Grid2 
                size={8} 
                children={<BuilderDateField />}
            />

            <Grid2 
                size={8} 
                children={<BuilderEnumField />}
            />
        </>
    )
}