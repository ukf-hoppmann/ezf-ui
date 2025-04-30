import { Divider, Grid2, Stack } from "@mui/material";
import React, { useState } from "react";
import { useSelector } from "react-redux";
import { getCurPiz } from "../../../Redux/PatientManager/PatientManagerSlice";
import OverviewHeader from "../OverviewHeader/OverviewHeader";
import SideBar from "./SideBar";



/**
 * The `PatientManagerRootLayout` component serves as the root layout for the Patient Manager view.
 * It organizes the layout into three main sections using a grid system:
 * 
 * 1. **Header Section**: Displays the `OverviewHeader` component and a divider.
 * 2. **Sidebar Section**: Contains the `SideBar` component, which allows users to set the current view.
 * 3. **Main Content Section**: Dynamically renders the content of the current view if a patient (`curPiz`) is selected.
 * 
 * The component leverages the `useSelector` hook to retrieve the current patient (`curPiz`) from the Redux store
 * and uses the `useState` hook to manage the currently selected view.
 * 
 * @returns A JSX element representing the layout of the Patient Manager view.
 */
export default function PatientManagerRootLayout() {

    const [currentView, setCurrentView] = useState<React.ReactNode>()

    const curPiz = useSelector(getCurPiz)

    return (
        <Stack sx={{height: '100%'}} spacing={1} arial-label="Patient Manager Root Layout">

            <OverviewHeader />

            <Grid2 
                container 
                spacing={1}
                sx={{height: '100%'}}
            >
                <Grid2 size={2}
                    sx={{height: '100%'}}
                >
                    <SideBar 
                        setCurrentView={setCurrentView}
                    />

                </Grid2>
                <Grid2 size={0.01}>
                    <Divider orientation="vertical" />
                </Grid2>


                <Grid2 size='grow' 
                >
                    { curPiz ? currentView : null }
                </Grid2>

            </Grid2>

        </Stack>

    )


}