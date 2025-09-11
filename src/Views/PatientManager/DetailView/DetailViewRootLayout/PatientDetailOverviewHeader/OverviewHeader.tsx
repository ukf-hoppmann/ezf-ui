import { Grid2 } from "@mui/material";
import CurrentPatient from "./CurrentPatientField";
import SearchPatientField from "./SearchPatientField";



export default function OverviewHeader() {
    const sxParams = {
        px: 2
    }


    return (
        <Grid2 container>

            <Grid2 size={2} sx={sxParams}>
                <CurrentPatient />
            </Grid2>


            <Grid2 size={8} />


            <Grid2 size={2} sx={sxParams}>
                    <SearchPatientField />
            </Grid2>


            
        </Grid2>
    )
}

