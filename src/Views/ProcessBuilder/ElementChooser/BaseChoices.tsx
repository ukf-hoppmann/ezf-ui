import { FormControlLabel, Switch, TextField } from "@mui/material";
import { IFormField } from "../../../Redux/Entities/ProcessManagerEntities";


interface NewFieldBaseChoicesProps {
    fieldData: IFormField;
}

export function NewFieldBaseChoices({fieldData}: NewFieldBaseChoicesProps) {


    return (
        <>
            <TextField
                label="Lable name"
                onChange={(event) => fieldData.field_label = event.currentTarget.value}
            />

            {/* Choose unique field name */}
            <TextField 
                label="Unique field name."
                defaultValue={fieldData.field_name}
                onChange={(event) => fieldData.field_name = event.currentTarget.value }
            />

            {/*Check if mandatory */}
            <FormControlLabel
                label="Field is mandatory?"
                control={<Switch
                    onChange={(e) => {
                        fieldData.field_mandatory = e.target.checked;
                    }}
                />}
            />
        </>
    )

}