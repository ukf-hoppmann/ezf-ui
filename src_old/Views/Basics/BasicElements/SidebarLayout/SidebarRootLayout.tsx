import { Divider, Grid, Stack } from "@mui/material";
import React, { useState } from "react";
import HeaderElement from "./HeaderElement";
import SideBar, { ElementToRender } from "./SideBar";



interface SidebarRootLayoutProps {
    sidebarElements: (setHeaderView: React.Dispatch<React.SetStateAction<React.ReactNode>>) => ElementToRender[]
}

export default function SidebarRootLayout({sidebarElements}: SidebarRootLayoutProps) {
    
    const [currentBodyView, setCurrentBodyView] = useState<React.ReactNode>()
    const [headerView, setHeaderView] = useState<React.ReactNode>(null)

    return (
        <Stack
            spacing={1}
            sx={{justifyContent: 'center'}}
            aria-label="General Overview Main View Stack"
        >

            <HeaderElement view={headerView}/>
            
            <Grid
                container
                spacing={1}
            >

                <Grid
                    size={2}
                    children={
                        <SideBar 
                            elementsToRender={sidebarElements(setHeaderView)}
                            setCurrentView={setCurrentBodyView}
                            currentView={currentBodyView}
                        />
                    }
                />

                <Grid 
                    children={<Divider orientation="vertical"/>}
                />

                <Grid 
                    size='grow'
                    children={
                         currentBodyView
                    }
                />


            </Grid>
            

        </Stack>
    )


}