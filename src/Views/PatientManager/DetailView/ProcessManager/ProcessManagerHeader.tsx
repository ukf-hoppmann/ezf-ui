import { Grid2 } from "@mui/material"
import CurrentPatient from "../DetailViewRootLayout/DetailOverviewHeaderElements/CurrentPatientField"
import SearchPatientField from "../DetailViewRootLayout/DetailOverviewHeaderElements/SearchPatientField"


export default function ProcessManagerHeader() {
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