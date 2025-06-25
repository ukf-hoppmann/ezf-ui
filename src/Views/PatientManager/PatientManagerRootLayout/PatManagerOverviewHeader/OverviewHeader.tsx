import { Grid2, Paper } from "@mui/material";
import CurrentPatient from "./CurrentPatientField";
import SearchPatientField from "./SearchPatientField";



export default function OverviewHeader() {
    const sxParams = {
        px: 2
    }


    return (
        <Paper
            aria-label="Overview Header"
            elevation={1}
            sx={{
                border: '5px red solid',
                alignItems: 'center',
                py: 0.5,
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

