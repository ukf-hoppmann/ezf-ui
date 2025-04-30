import { Grid2, Paper } from "@mui/material";
import CurrentPatient from "../GeneralComponents/CurrentPatientField";
import SearchPatientField from "./SearchPatientField";



export default function OverviewHeader() {
    const sxParams = {
        px: 2
    }


    return (
        <Paper
            aria-label="Overview Header"
            elevation={3}
            sx={{
                alignItems: 'center',
                width: '100%',
                p: 1,
            }}
        >
            <Grid2 container>

                <Grid2 size={2} sx={sxParams}>
                    <CurrentPatient />
                </Grid2>


                <Grid2 size={8} />


                <Grid2 size={2} sx={sxParams}>
                        <SearchPatientField />
                </Grid2>


                
            </Grid2>
        </Paper>
    )
}

