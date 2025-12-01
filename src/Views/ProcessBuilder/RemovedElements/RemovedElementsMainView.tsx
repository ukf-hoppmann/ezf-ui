import { Delete, LabelImportant } from "@mui/icons-material";
import { Divider, FormControlLabel, Stack } from "@mui/material";
import { IForm, IProcess } from "../../../Redux/Entities/ProcessManagerEntities";
import RemovedFields from "./RemovedFields";
import RemovedForms from "./RemovedForms";



interface IRemovedFormFieldProps {
    curForm: IForm
    curProcess: IProcess
}

export default function RemovedElementsView(props: IRemovedFormFieldProps) {
    const {curProcess} = props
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

            <RemovedForms curProcess={curProcess} />

            <Divider />


            <FormControlLabel
                label={'Fields'}
                control={<LabelImportant />}
            />
            <RemovedFields curProcess={curProcess} />
        </Stack>
    )

}


