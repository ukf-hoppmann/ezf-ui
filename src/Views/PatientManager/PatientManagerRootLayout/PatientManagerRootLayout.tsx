import { Grid2 } from "@mui/material";
import SideBar from "./SideBar";
import OverviewHeader from "../OverviewHeader/OverviewHeader";
import React, { useState } from "react";
import { useSelector } from "react-redux";
import { RootState } from "../../../Redux/ReduxStore";


export default function PatientManagerRootLayout() {

    const [currentView, setCurrentView] = useState<React.ReactNode>()
    const curPiz = useSelector((state: RootState) => state.patientManager.curPiz)

    return (
        <Grid2 container spacing={1}>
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
                { curPiz ? currentView : null }
            </Grid2>


        </Grid2>
    )


}