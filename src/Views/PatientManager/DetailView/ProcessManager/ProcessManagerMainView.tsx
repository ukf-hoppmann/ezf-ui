import { Divider, Grid2 } from "@mui/material";
import { ISidebarInjections } from "../../../Basics/BasicElements/SideBar";
import FormStepper from "./FormComponents/FormStepper";
import ProcessList from "./ProcessList";
import { useEffect } from "react";
import OverviewHeader from "../DetailViewRootLayout/PatientDetailOverviewHeader/OverviewHeader";


export default function ProcessManagerMainView({setHeaderView}: ISidebarInjections) {

    useEffect(() => {
        setHeaderView(<OverviewHeader />)
    }, [setHeaderView])

    return (
            <Grid2 container spacing={2} aria-label="Process Manager Main View" >

                <Grid2 size='grow' />
                
                <Grid2 size={3} aria-label="Process List" >
                    <ProcessList />
                </Grid2>
                
                <Grid2 size='grow' />

                <Grid2>
                    <Divider orientation="vertical" style={{opacity: '0.4'}}/>
                </Grid2>

                <Grid2 size='grow' />

                <Grid2 size={7} aria-label="Process Forms" >
                    <FormStepper />
                </Grid2>

                <Grid2 size='grow' />
            </Grid2>

    )
}
