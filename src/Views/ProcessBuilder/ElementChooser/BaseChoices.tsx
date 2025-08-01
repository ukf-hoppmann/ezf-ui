import { FormControlLabel, Grid2, Switch, TextField } from "@mui/material";
import { IFormField } from "../../../Redux/Entities/ProcessManagerEntities";


interface NewFieldBaseChoicesProps {
    fieldData: IFormField;
}

export function NewFieldBaseChoices({fieldData}: NewFieldBaseChoicesProps) {


    return (
        <>
            <Grid2 size={12}>
                <TextField
                    fullWidth
                    label="Lable name"
                    onChange={(event) => fieldData.field_label = event.currentTarget.value}
                />
            </Grid2>

            <Grid2 size={12}>
                {/*Check if mandatory */}
                <FormControlLabel
                    sx={{margin: 0}}
                    label="Is the field mandatory?"
                    control={<Switch
                        onChange={(e) => {
                            fieldData.field_mandatory = e.target.checked;
                        }}
                    />}
                />
            </Grid2>

            <Grid2 size={12}>
                {/* Choose unique field name */}
                <TextField
                    fullWidth
                    label="Unique field name."
                    defaultValue={fieldData.field_name}
                    onChange={(event) => fieldData.field_name = event.currentTarget.value }
                />
            </Grid2>
        </>
    )

}