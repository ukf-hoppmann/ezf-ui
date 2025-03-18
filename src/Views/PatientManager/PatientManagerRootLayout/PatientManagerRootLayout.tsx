import { Grid2 } from "@mui/material";
import SideBar from "./SideBar";
import OverviewHeader from "../OverviewHeader/OverviewHeader";
import React, { useState } from "react";


export default function PatientManagerRootLayout() {

    const [currentView, setCurrentView] = useState<React.ReactNode>()

    return (
        <Grid2 container>
            <Grid2 size={12}
                sx={{border: '2px white solid'}}
            >
                <OverviewHeader />
            </Grid2>


            <Grid2 size={2}
                sx={{border: "2px red solid"}}
            >
                <SideBar 
                    setCurrentView={setCurrentView}
                />
            </Grid2>


            <Grid2 size={10} 
                sx={{border: "2px blue solid"}}
            >
                {currentView}
            </Grid2>


        </Grid2>
    )


}