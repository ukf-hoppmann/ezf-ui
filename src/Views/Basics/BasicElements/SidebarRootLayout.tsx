import { Divider, Grid2, Stack } from "@mui/material";
import React, { useState } from "react";
import HeaderElement from "../../Basics/BasicElements/HeaderElement";
import SideBar, { ElementToRender } from "../../Basics/BasicElements/SideBar";



interface SidebarRootLayoutProps {
    sidebarElements: (setHeaderView: React.Dispatch<React.SetStateAction<React.ReactNode>>) => ElementToRender[]
}

export default function SidebarRootLayout({sidebarElements}: SidebarRootLayoutProps) {
    
    const [currentBodyView, setCurrentBodyView] = useState<React.ReactNode>()
    const [headerView, setHeaderView] = useState<React.ReactNode>(null)
    


    return (
        <Stack
            spacing={1}
            justifyContent='center'
            aria-label="General Overview Main View Stack"
        >

            <HeaderElement view={headerView}/>
            
            <Grid2
                container
                spacing={1}
            >

                <Grid2
                    size={2}
                    children={
                        <SideBar 
                            elementsToRender={sidebarElements(setHeaderView)}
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