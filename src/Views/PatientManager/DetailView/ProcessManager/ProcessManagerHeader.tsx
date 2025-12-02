import { Grid } from "@mui/material"
import CurrentPatient from "../DetailViewRootLayout/DetailOverviewHeaderElements/CurrentPatientField"
import SearchPatientField from "../DetailViewRootLayout/DetailOverviewHeaderElements/SearchPatientField"


export default function ProcessManagerHeader() {

    return (
        <Grid container spacing={1}>

            <Grid size={2} sx={{px: 2}}>
                <CurrentPatient />
            </Grid>


            <Grid size='grow' />


            <Grid size={2} >
                    <SearchPatientField />
            </Grid>


            
        </Grid>
    )
}