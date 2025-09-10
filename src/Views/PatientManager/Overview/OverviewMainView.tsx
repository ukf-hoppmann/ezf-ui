import { Divider, Grid2, Stack } from "@mui/material";
import SideBar, { ElementToRender } from "../../Basics/BasicElements/SideBar";
import { Groups } from "@mui/icons-material";
import PatientOverviewMainView from "./PatientOverview/PatientOverviewMainView";
import React, { useState } from "react";



const sidebarElements: () => ElementToRender[] = () => {
    
    return [
        {itemText: "Patient Overview", icon: Groups, component: PatientOverviewMainView}
    ]
}


export default function OverviewMainView() {

    const [currentView, setCurrentView] = useState<React.ReactNode>()



    return (
        <Stack
            spacing={1}
            justifyContent='center'
            aria-label="General Overview Main View Stack"
        >
            <Grid2
                container
                spacing={1}
            >

                <Grid2
                    size={2}
                    children={
                        <SideBar 
                            elementsToRender={sidebarElements()}
                            setCurrentView={setCurrentView}
                            currentView={currentView}
                        />
                    }
                />

                <Grid2 
                    children={<Divider orientation="vertical"/>}
                />

                <Grid2 
                    size='grow'
                    children={
                         currentView
                    }
                />


            </Grid2>
            

        </Stack>
    )


}