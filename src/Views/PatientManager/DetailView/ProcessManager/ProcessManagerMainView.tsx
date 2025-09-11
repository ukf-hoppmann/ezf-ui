import { Divider, Grid2 } from "@mui/material";
import FormStepper from "./FormComponents/FormStepper";
import ProcessList from "./ProcessList";
import { IInjectableHeaderProps } from "../../../Basics/BasicElements/SideBar";
import { useEffect } from "react";
import OverviewHeader from "../PatientDetailRootLayout/PatientDetailOverviewHeader/OverviewHeader";


export default function ProcessManagerMainView({setHeaderView}: IInjectableHeaderProps) {

    useEffect(() => {
        setHeaderView()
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
