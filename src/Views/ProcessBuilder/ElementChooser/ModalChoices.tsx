import { FormControlLabel, Grid2, Switch, TextField } from "@mui/material";
import { IFormField } from "../../../Redux/Entities/ProcessManagerEntities";


// export interface INewFieldBaseChoiscesProps{
//     fieldData: IFormField
// }


export function NewFieldBaseChoices(fieldData: IFormField ) {

    return (
        <>
            <Grid2 size={12}>
                <TextField
                    fullWidth
                    label="Lable name"
                    defaultValue={fieldData.field_label}
                    onChange={(event) => fieldData.field_label = event.currentTarget.value}
                />
            </Grid2>

            <Grid2 size={12}>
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
            </Grid2>

            {/* <Grid2 size={12}> */}
                {/* Choose unique field name */}
                {/* <TextField
                    fullWidth
                    label="Unique field name."
                    defaultValue={fieldData.field_name}
                    onChange={(event) => fieldData.field_name = event.currentTarget.value }
                /> */}
            {/* </Grid2> */}
        </>
    )

}



export function NewEnumFieldChoice(fieldData: IFormField) {

    const setEnumValues = (enumValueString: string) => {
        let choices = enumValueString
            .split('\n')
            .map(choice => choice.trim())
            .filter(choice => choice !== "")
        fieldData.enum_values = choices
    }


    return (
        <>
            {NewFieldBaseChoices(fieldData)}

            <Grid2 size={12}>
                <TextField 
                    multiline
                    label='Add enum choices. One choice per line.'
                    defaultValue={fieldData.enum_values?.join("\n")}
                    onChange={e => setEnumValues(e.currentTarget.value)}
                />
            </Grid2>

        </>
    )


}