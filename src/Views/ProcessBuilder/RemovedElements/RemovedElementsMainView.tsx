import { Delete, LabelImportant } from "@mui/icons-material";
import { Divider, FormControlLabel, Stack } from "@mui/material";
import RemovedFields from "./RemovedFields";
import RemovedForms from "./RemovedForms";
import { useProcessBuilderContext } from "../ProcessBuilderContext";




export default function RemovedElementsView() {
    const {processTemplate} = useProcessBuilderContext()

    return (
        <Stack alignContent={'center'} justifyContent={'center'} spacing={1}>
            <FormControlLabel 
                control={<Delete />}
                label="Removed elements"
            />
            <Divider />

            
            <FormControlLabel
                label={'Forms'}
                control={<LabelImportant />}
            />

            <RemovedForms curProcess={processTemplate} />

            <Divider />


            <FormControlLabel
                label={'Fields'}
                control={<LabelImportant />}
            />
            <RemovedFields curProcess={processTemplate} />
        </Stack>
    )

}


