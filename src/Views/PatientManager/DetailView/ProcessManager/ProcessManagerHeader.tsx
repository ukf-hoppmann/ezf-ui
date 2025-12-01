import { Grid2 } from "@mui/material"
import CurrentPatient from "../DetailViewRootLayout/DetailOverviewHeaderElements/CurrentPatientField"
import SearchPatientField from "../DetailViewRootLayout/DetailOverviewHeaderElements/SearchPatientField"


export default function ProcessManagerHeader() {

    return (
        <Grid2 container spacing={1}>

            <Grid2 size={2} sx={{px: 2}}>
                <CurrentPatient />
            </Grid2>


            <Grid2 size='grow' />


            <Grid2 size={2} >
                    <SearchPatientField />
            </Grid2>


            
        </Grid2>
    )
}