import { Box, TextField } from "@mui/material";
import { useAppSelector } from "../../../Redux/General/GetSelectors";



export default function OverviewHeader() {

    // const piz = useSelector((state: RootState) => state.piz);
    const curPiz = useAppSelector((state) => state.patientManager.curPiz)


    return (
        <Box>
            <TextField
                size="small"
                variant="standard"
                value={curPiz}
                disabled
                label="current patient"
            />
        </Box>

    )
}