// import { FormControlLabel, Grid, Switch, TextField } from "@mui/material";
// import { IFormField } from "../../../../Redux/Entities/ProcessManagerEntities";


// export function NewFieldBaseChoicess(fieldData: IFormField ) {

//     const isMandatory = fieldData.field_options?.some(option => option.option === 'mandatoryField' && option.value === "true") ?? false

//     return (
//         <>
//         <h1> HI</h1>
//             <Grid size={12}>
//                 <TextField
//                     fullWidth
//                     label="Lable name"
//                     defaultValue={fieldData.field_label}
//                     onChange={(event) => fieldData.field_label = event.currentTarget.value}
//                 />
//             </Grid>

//             <Grid size={12}>
//                 {/*Check if mandatory */}
//                 <FormControlLabel
//                     sx={{margin: 0}}
//                     label="Is the field mandatory?"
//                     control={<Switch
//                         defaultChecked={isMandatory}
//                         onChange={(e) => {
//                             fieldData.field_mandatory = e.target.checked;
//                         }}
//                     />}
//                 />
//             </Grid>
//         </>
//     )
// }