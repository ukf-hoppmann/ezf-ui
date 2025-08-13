/**
 * This function returns the body for the confirmation modal in both cases
 * upon creating a new Form and upon editing an existing Form
 * @param bodyData 
 * @returns 
 */

import { Stack, TextField } from "@mui/material";
import { IForm } from "../../../../Redux/Entities/ProcessManagerEntities";

export default function AddOrEditFormModalBody(bodyData: IForm) {

    return(
        <Stack spacing={2}>
            <TextField 
                label='Add form name here'
                defaultValue={bodyData.form_label}
                onChange={(e) => bodyData.form_label = e.currentTarget.value}
            />
        </Stack>
    )
}