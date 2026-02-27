import { FormControlLabel, Grid, Switch, TextField } from "@mui/material";
import { IFormField } from "../../../../Redux/Entities/ProcessManagerEntities";


export function NewFieldBaseChoices(fieldData: IFormField ) {

    return (
        <>
            <Grid size={12}>
                <TextField
                    fullWidth
                    label="Lable name"
                    defaultValue={fieldData.field_label}
                    onChange={(event) => fieldData.field_label = event.currentTarget.value}
                />
            </Grid>

            <Grid size={12}>
                {/*Check if mandatory */}
                <FormControlLabel
                    sx={{margin: 0}}
                    label="Is the field mandatory?"
                    control={<Switch
                        defaultChecked={fieldData.field_mandatory}
                        onChange={(e) => {
                            fieldData.field_mandatory = e.target.checked;
                        }}
                    />}
                />
            </Grid>
        </>
    )
}