import { Divider, Grid2, Stack } from "@mui/material";
import SideBar, { ElementToRender } from "../../Basics/BasicElements/SideBar";
import { Groups } from "@mui/icons-material";
import PatientOverviewMainView from "./PatientOverview/PatientOverviewMainView";
import React, { useState } from "react";
import HeaderElement from "../../Basics/BasicElements/HeaderElement";



const sidebarElements: () => ElementToRender[] = () => {
    
    return [
        {itemText: "Patient Overview", icon: Groups, component: PatientOverviewMainView}
    ]
}


export default function OverviewMainView() {

    const [currentBodyView, setCurrentBodyView] = useState<React.ReactNode>()
    const [headerView, setHeaderView] = useState<React.ReactNode>(null)



    return (
        <Stack
            spacing={1}
            justifyContent='center'
            aria-label="General Overview Main View Stack"
        >


            <HeaderElement 
                view={headerView}
            />
            
            
            <Grid2
                container
                spacing={1}
            >
                <Grid2
                    size={2}
                    children={
                        <SideBar 
                            elementsToRender={sidebarElements()}
                            setCurrentView={setCurrentBodyView}
                            currentView={currentBodyView}
                        />
                    }
                />

                <Grid2 
                    children={<Divider orientation="vertical"/>}
                />

                <Grid2 
                    size='grow'
                    children={
                         currentBodyView
                    }
                />


            </Grid2>
            

        </Stack>
    )


}