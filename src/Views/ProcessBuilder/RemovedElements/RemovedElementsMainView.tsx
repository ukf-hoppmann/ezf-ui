import { Delete, LabelImportant } from "@mui/icons-material";
import { Divider, FormControlLabel, Stack } from "@mui/material";
import { useProcessTemplateContext } from "../ProcessBuilderContext";
import RemovedFields from "./RemovedFields";
import RemovedForms from "./RemovedForms";




export default function RemovedElementsView() {
    const {processTemplate} = useProcessTemplateContext()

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


