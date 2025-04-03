import { Divider, Grid2, Paper } from "@mui/material";
import SideBar from "./SideBar";
import OverviewHeader from "../OverviewHeader/OverviewHeader";
import React, { Fragment, useState } from "react";
import { useSelector } from "react-redux";
import { selectCurPiz } from "../../../Redux/PatientManager/PatientManagerSlice";



export default function PatientManagerRootLayout() {

    const [currentView, setCurrentView] = useState<React.ReactNode>()

    const curPiz = useSelector(selectCurPiz)

    return (
        <Grid2 
            container 
            spacing={1}
        >
            <Grid2 size={12}
                // sx={{border: '2px white solid'}}
            >
                <OverviewHeader />
                {/* <hr></hr> */}
                {/* <Divider /> */}
            </Grid2>

            <Grid2 size={2}
                sx={{height: '100vh'}}
                // sx={{border: "2px red solid"}}
            >
                    <SideBar 
                        setCurrentView={setCurrentView}
                    />

            </Grid2>
            <Grid2 size={0.01}>
                <Divider orientation="vertical"/>
            </Grid2>


            <Grid2 size={9} 
                // sx={{border: "2px blue solid"}}
            >
                { curPiz ? currentView : null }
            </Grid2>


        </Grid2>
    )


}